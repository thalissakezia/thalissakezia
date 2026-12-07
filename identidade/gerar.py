"""DATA//FLUX: gera as peças gráficas do perfil e do portfólio.

Saídas (caminhos relativos à raiz do repositório):
  assets/banner.svg            banner animado do README (SVG + CSS + SMIL, sem JavaScript)
  assets/banner-fallback.png   versão estática do banner (2400 x 600)
  assets/social-preview.png    imagem de compartilhamento (1280 x 640)
  assets/cards/<card>.svg      cartões dos projetos do README
  portfolio/public/og.png      cópia da imagem de compartilhamento para o site
  portfolio/public/favicon.svg ícone do site

Os projetos vêm de portfolio/src/data/projects.json (a mesma fonte de dados do site).

Uso:
  pip install fonttools brotli
  python identidade/gerar.py            # gera os SVGs
  python identidade/gerar.py --png      # também gera os PNGs (precisa do Google Chrome)

As fontes (Space Grotesk e JetBrains Mono, licença OFL) são baixadas uma vez para
identidade/.fontes/ e embutidas em subconjunto dentro de cada SVG, para que o GitHub
mostre a tipografia correta mesmo exibindo o SVG como imagem.
"""
from __future__ import annotations

import base64
import io
import json
import math
import os
import random
import shutil
import subprocess
import sys
import tempfile
import urllib.request
from html import escape

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PASTA_FONTES = os.path.join(RAIZ, "identidade", ".fontes")

# ---------------------------------------------------------------- paleta
PRETO = "#080B0D"
GRAFITE = "#171D20"
GRAFITE2 = "#20282B"
CIANO = "#48F0C1"
VERDE = "#1D9F89"
VERDE_ESCURO = "#123A35"
BRANCO = "#E8F0EF"
CINZA = "#849397"

FONTES = {
    "grotesk": ("SpaceGrotesk[wght].ttf", "https://raw.githubusercontent.com/google/fonts/main/ofl/spacegrotesk/SpaceGrotesk%5Bwght%5D.ttf"),
    "mono": ("JetBrainsMono[wght].ttf", "https://raw.githubusercontent.com/google/fonts/main/ofl/jetbrainsmono/JetBrainsMono%5Bwght%5D.ttf"),
}


# ---------------------------------------------------------------- fontes
def _arquivo_fonte(chave: str) -> str:
    nome, url = FONTES[chave]
    caminho = os.path.join(PASTA_FONTES, nome)
    if not os.path.exists(caminho):
        os.makedirs(PASTA_FONTES, exist_ok=True)
        with urllib.request.urlopen(url, timeout=60) as r, open(caminho, "wb") as f:
            f.write(r.read())
    return caminho


def fonte_embutida(chave: str, peso: int, texto: str, familia: str) -> str:
    """@font-face com subconjunto WOFF2 em base64 contendo só os caracteres usados."""
    from fontTools import subset
    from fontTools.ttLib import TTFont
    from fontTools.varLib.instancer import instantiateVariableFont

    fonte = TTFont(_arquivo_fonte(chave))
    fonte = instantiateVariableFont(fonte, {"wght": peso})
    opcoes = subset.Options()
    opcoes.flavor = "woff2"
    opcoes.layout_features = ["kern", "liga"]
    opcoes.name_IDs = []
    sub = subset.Subsetter(opcoes)
    sub.populate(text="".join(sorted(set(texto + " "))))
    sub.subset(fonte)
    buf = io.BytesIO()
    fonte.flavor = "woff2"
    fonte.save(buf)
    b64 = base64.b64encode(buf.getvalue()).decode()
    return f"@font-face{{font-family:'{familia}';font-weight:{peso};src:url(data:font/woff2;base64,{b64}) format('woff2')}}"


PILHA_TITULO = "'DF Grotesk','Space Grotesk','Segoe UI',Arial,sans-serif"
PILHA_MONO = "'DF Mono','JetBrains Mono',Consolas,'Courier New',monospace"


# ---------------------------------------------------------------- geometria
def suave(pontos: list[tuple[float, float]]) -> str:
    """Curva Catmull-Rom convertida em Bézier cúbica."""
    if len(pontos) < 2:
        return ""
    d = f"M{pontos[0][0]:.1f} {pontos[0][1]:.1f}"
    for i in range(len(pontos) - 1):
        p0 = pontos[i - 1] if i > 0 else pontos[i]
        p1, p2 = pontos[i], pontos[i + 1]
        p3 = pontos[i + 2] if i + 2 < len(pontos) else p2
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f" C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {p2[0]:.1f} {p2[1]:.1f}"
    return d


def comprimento(pontos):
    return sum(math.dist(pontos[i], pontos[i + 1]) for i in range(len(pontos) - 1))


class Campo:
    """Regras do campo DATA//FLUX: ondas sobrepostas definem a direção do fluxo."""

    def __init__(self, semente: int, largura: float, altura: float):
        self.r = random.Random(semente)
        self.w, self.h = largura, altura
        self.ondas = [(self.r.uniform(0.004, 0.009), self.r.uniform(0, 6.28), self.r.uniform(0.25, 0.5)) for _ in range(3)]

    def y(self, x: float, base: float, amp: float) -> float:
        v = sum(a * math.sin(x * f + p) for f, p, a in self.ondas)
        return base + v * amp

    def linha(self, base: float, amp: float, x0: float, x1: float, passo: float = 24) -> list[tuple[float, float]]:
        xs, x = [], x0
        while x <= x1 + 0.1:
            xs.append(x)
            x += passo
        return [(x, self.y(x, base, amp)) for x in xs]


# ---------------------------------------------------------------- banner
def banner(largura=1200, altura=300, animado=True, semente=7, social=False) -> str:
    campo = Campo(semente, largura, altura)
    r = campo.r
    esc = altura / 300
    nome = "THALISSA SILVA"
    rotulo_a, rotulo_b = "DATA", "FLUX"
    area = "ANÁLISE DE DADOS · BI · AUTOMAÇÃO"
    frase = "Explorando dados. Construindo possibilidades."
    complemento = "Análise de dados, visualização, automação e inteligência artificial."
    endereco = "github.com/thalissakezia"

    textos_grotesk_700 = nome
    textos_grotesk_400 = frase + (complemento if social else "")
    textos_mono = rotulo_a + rotulo_b + "//" + area + endereco + "—"
    css_fontes = "".join([
        fonte_embutida("grotesk", 700, textos_grotesk_700, "DF Grotesk"),
        fonte_embutida("grotesk", 400, textos_grotesk_400, "DF Grotesk"),
        fonte_embutida("mono", 500, textos_mono, "DF Mono"),
    ])

    inicio_rede = largura * (0.50 if not social else 0.46)
    meio = altura * 0.5

    # --- linhas de fluxo (ondas de dados)
    fluxos = []
    n_fluxos = 9
    for i in range(n_fluxos):
        base = altura * (0.18 + 0.68 * i / (n_fluxos - 1))
        amp = (34 + r.uniform(-8, 12)) * esc
        pts = campo.linha(base, amp, -20, largura + 20, 30 * esc)
        fluxos.append(pts)

    # --- nós: amostrados sobre as linhas de fluxo, com densidade crescente para a direita
    nos = []
    for pts in fluxos:
        for (x, y) in pts:
            if x < inicio_rede - 40:
                continue
            prob = 0.12 + 0.46 * min(1, (x - inicio_rede) / (largura - inicio_rede))
            if r.random() < prob:
                nos.append((x + r.uniform(-10, 10) * esc, y + r.uniform(-10, 10) * esc))
    nos = [p for p in nos if 8 < p[1] < altura - 8 and p[0] < largura - 10]

    # --- conexões: vizinhos próximos, no máximo 3 por nó
    raio = 66 * esc
    grau = [0] * len(nos)
    arestas = []
    for i, a in enumerate(nos):
        viz = sorted(((math.dist(a, b), j) for j, b in enumerate(nos) if j > i), key=lambda t: t[0])
        for dist, j in viz[:4]:
            if dist < raio and grau[i] < 3 and grau[j] < 3:
                arestas.append((i, j, dist))
                grau[i] += 1
                grau[j] += 1

    partes = []
    defs = []
    estilo = []

    # máscara: o campo se dissolve à esquerda para deixar o nome legível
    defs.append(
        f'<linearGradient id="fade" x1="0" x2="1" y1="0" y2="0">'
        f'<stop offset="0" stop-color="#fff" stop-opacity=".10"/>'
        f'<stop offset="{(inicio_rede - 120) / largura:.3f}" stop-color="#fff" stop-opacity=".16"/>'
        f'<stop offset="{(inicio_rede + 60) / largura:.3f}" stop-color="#fff" stop-opacity="1"/>'
        f'<stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient>'
        f'<mask id="m"><rect width="{largura}" height="{altura}" fill="url(#fade)"/></mask>'
        f'<radialGradient id="luz" cx="{(largura * 0.8) / largura:.2f}" cy=".55" r=".55">'
        f'<stop offset="0" stop-color="{GRAFITE}"/><stop offset="1" stop-color="{PRETO}"/></radialGradient>'
        f'<clipPath id="moldura"><rect width="{largura}" height="{altura}" rx="{16 * esc:.0f}"/></clipPath>'
    )

    # fundo
    partes.append(f'<rect width="{largura}" height="{altura}" fill="url(#luz)"/>')

    # grade sutil de coordenadas (linhas verticais finas, ritmo de 40px)
    grade = "".join(
        f'<line x1="{x:.0f}" y1="0" x2="{x:.0f}" y2="{altura}"/>' for x in range(int(inicio_rede), largura, int(40 * esc))
    )
    partes.append(f'<g stroke="{GRAFITE2}" stroke-width="1" opacity=".45">{grade}</g>')

    campo_svg = []
    # linhas de fluxo: base + tracejado em movimento
    for i, pts in enumerate(fluxos):
        d = suave(pts)
        L = comprimento(pts)
        campo_svg.append(f'<path d="{d}" stroke="{VERDE_ESCURO}" stroke-width="1"/>')
        dash = f"{r.randint(2, 6)} {r.randint(14, 34)}"
        dur = r.uniform(18, 34)
        cls = f' class="flui" style="animation-duration:{dur:.1f}s;animation-delay:-{r.uniform(0, dur):.1f}s"' if animado else ""
        campo_svg.append(f'<path d="{d}" stroke="{VERDE}" stroke-width="1" stroke-dasharray="{dash}" opacity=".55"{cls}/>')
        if i in (2, 5, 7):
            # pacotes de dados: traços curtos em ciano percorrendo a onda
            dur2 = r.uniform(9, 15)
            cls2 = f' class="pacote" style="animation-duration:{dur2:.1f}s;animation-delay:-{r.uniform(0, dur2):.1f}s"' if animado else ""
            campo_svg.append(
                f'<path d="{d}" stroke="{CIANO}" stroke-width="1.4" stroke-linecap="round" '
                f'stroke-dasharray="26 {L / 2.2:.0f}" opacity=".8"{cls2}/>'
            )
    partes.append(f'<g fill="none" mask="url(#m)">{"".join(campo_svg)}</g>')

    # conexões: parte delas se forma e desaparece em ciclo
    rede = []
    for k, (i, j, dist) in enumerate(arestas):
        (x1, y1), (x2, y2) = nos[i], nos[j]
        if animado and k % 3 == 0:
            dur = r.uniform(6, 11)
            rede.append(
                f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke-dasharray="{dist:.0f}" '
                f'class="forma" style="--l:{dist:.0f};animation-duration:{dur:.1f}s;animation-delay:-{r.uniform(0, dur):.1f}s"/>'
            )
        else:
            rede.append(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}"/>')
    partes.append(f'<g stroke="{VERDE}" stroke-width=".8" opacity=".55" mask="url(#m)">{"".join(rede)}</g>')

    # pacotes percorrendo cadeias de conexões (SMIL animateMotion)
    if animado:
        caminhos = []
        usados = set()
        adj: dict[int, list[int]] = {}
        for i, j, _ in arestas:
            adj.setdefault(i, []).append(j)
            adj.setdefault(j, []).append(i)
        inicios = sorted(adj, key=lambda n: nos[n][0])[:12]
        for s in inicios:
            cadeia = [s]
            atual = s
            for _ in range(8):
                prox = [n for n in adj.get(atual, []) if n not in cadeia and nos[n][0] >= nos[atual][0] - 10]
                if not prox:
                    break
                atual = max(prox, key=lambda n: nos[n][0])
                cadeia.append(atual)
            chave = tuple(cadeia[:3])
            if len(cadeia) >= 4 and chave not in usados:
                usados.add(chave)
                caminhos.append(cadeia)
        mov = []
        for k, cadeia in enumerate(caminhos[:5]):
            d = "M" + " L".join(f"{nos[n][0]:.1f} {nos[n][1]:.1f}" for n in cadeia)
            dur = r.uniform(5, 9)
            mov.append(
                f'<circle r="{2.2 * esc:.1f}" fill="{CIANO}"><animateMotion dur="{dur:.1f}s" begin="-{r.uniform(0, dur):.1f}s" '
                f'repeatCount="indefinite" path="{d}" keyPoints="0;1" keyTimes="0;1" calcMode="linear"/>'
                f'<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.85;1" dur="{dur:.1f}s" begin="-{r.uniform(0, dur):.1f}s" repeatCount="indefinite"/></circle>'
            )
        partes.append(f'<g mask="url(#m)">{"".join(mov)}</g>')

    # nós: profundidade por tamanho e opacidade; alguns em ciano com pulso
    pontos = []
    destaque = set(r.sample(range(len(nos)), k=min(7, len(nos))))
    for k, (x, y) in enumerate(nos):
        prof = r.random()
        rr = (1.1 + prof * 1.9) * esc
        if k in destaque:
            pontos.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rr + .6:.1f}" fill="{CIANO}"/>')
            if animado:
                dur = r.uniform(3.5, 6)
                pontos.append(
                    f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rr:.1f}" fill="none" stroke="{CIANO}" stroke-width="1" class="pulso" '
                    f'style="animation-duration:{dur:.1f}s;animation-delay:-{r.uniform(0, dur):.1f}s"/>'
                )
        else:
            pontos.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rr:.1f}" fill="{BRANCO if prof > .8 else VERDE}" opacity="{.35 + prof * .5:.2f}"/>')
    partes.append(f'<g mask="url(#m)">{"".join(pontos)}</g>')

    # partículas soltas em deriva (fundo)
    part = []
    for k in range(70 if not social else 90):
        x = r.uniform(0, largura)
        if x < inicio_rede and r.random() < .7:
            x = r.uniform(inicio_rede, largura)
        y = r.uniform(6, altura - 6)
        prof = r.random()
        cls = ""
        if animado:
            dur = r.uniform(10, 22)
            cls = f' class="deriva d{k % 4}" style="animation-duration:{dur:.1f}s;animation-delay:-{r.uniform(0, dur):.1f}s"'
        part.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{(.6 + prof * 1.2) * esc:.1f}" fill="{CINZA if prof < .7 else CIANO}" opacity="{.2 + prof * .45:.2f}"{cls}/>')
    partes.append(f'<g mask="url(#m)">{"".join(part)}</g>')

    # estrutura geométrica que se transforma: polígono estrelado de 12 vértices (morph via SMIL)
    cx, cy = largura * (0.845 if not social else 0.80), altura * 0.5
    R = 78 * esc

    def estrela(r1, r2, giro):
        pts = []
        for i in range(12):
            a = giro + i * math.pi / 6
            rr = r1 if i % 2 == 0 else r2
            pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
        return "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in pts) + " Z"

    formas = [estrela(R, R * .52, 0), estrela(R * .9, R * .9, .26), estrela(R * .62, R, .52), estrela(R, R * .52, 0)]
    morph = (f'<animate attributeName="d" dur="16s" repeatCount="indefinite" values="{";".join(formas)}" '
             f'calcMode="spline" keyTimes="0;.33;.66;1" keySplines=".45 0 .55 1;.45 0 .55 1;.45 0 .55 1"/>') if animado else ""
    anel = "".join(
        f'<circle cx="{cx + R * 1.18 * math.cos(i * math.pi / 12):.1f}" cy="{cy + R * 1.18 * math.sin(i * math.pi / 12):.1f}" r="{1.1 * esc:.1f}"/>'
        for i in range(24)
    )
    gira = ' class="gira"' if animado else ""
    partes.append(
        f'<g opacity=".9"><path d="{formas[0]}" fill="none" stroke="{VERDE}" stroke-width="1" stroke-linejoin="round">{morph}</path>'
        f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{R * 1.38:.1f}" fill="none" stroke="{GRAFITE2}" stroke-dasharray="2 6"/>'
        f'<g fill="{CINZA}"{gira} style="transform-origin:{cx:.1f}px {cy:.1f}px">{anel}</g>'
        f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{3 * esc:.1f}" fill="{CIANO}"/></g>'
    )

    # mini visualização: barras de distribuição no rodapé direito
    barras = []
    bx0 = largura * (0.60 if not social else 0.56)
    base_y = altura - 18 * esc
    for i in range(26):
        h = (6 + 30 * (0.5 + 0.5 * math.sin(i * .55 + 1.3)) * (0.6 + 0.4 * r.random())) * esc
        x = bx0 + i * 7 * esc
        cls = f' class="barra" style="animation-delay:-{i * .23:.2f}s"' if animado else ""
        barras.append(f'<rect x="{x:.1f}" y="{base_y - h:.1f}" width="{3 * esc:.1f}" height="{h:.1f}"{cls}/>')
    partes.append(f'<g fill="{VERDE_ESCURO}">{"".join(barras)}</g>')

    # ---------------- texto (sempre visível, sem depender de animação)
    x0 = 64 * esc if not social else 80
    t_rot = 13 * esc if not social else 17
    y_rot = (86 if not social else 210) * (esc if not social else 1)
    tam_nome = 70 * esc if not social else 96
    y_nome = (166 * esc) if not social else 318
    y_frase = (214 * esc) if not social else 384
    tam_frase = 21 * esc if not social else 30

    texto = []
    texto.append(
        f'<text x="{x0:.0f}" y="{y_rot:.0f}" font-family="{PILHA_MONO}" font-size="{t_rot:.1f}" font-weight="500" letter-spacing="{(3 * esc) if not social else 4:.1f}" fill="{CINZA}">'
        f'<tspan fill="{BRANCO}">{rotulo_a}</tspan><tspan fill="{CIANO}">//</tspan><tspan fill="{BRANCO}">{rotulo_b}</tspan>'
        f'<tspan dx="{14 if not social else 16:.0f}">—</tspan><tspan dx="{14 if not social else 16:.0f}">{escape(area)}</tspan></text>'
    )
    texto.append(
        f'<text x="{x0 - 3 * esc:.0f}" y="{y_nome:.0f}" font-family="{PILHA_TITULO}" font-size="{tam_nome:.0f}" font-weight="700" '
        f'letter-spacing="{-1 * esc:.1f}" fill="{BRANCO}">{nome}</text>'
    )
    # linha de base do nome que continua como fluxo até a rede
    y_lin = y_nome + 18 * esc if not social else y_nome + 26
    texto.append(f'<line x1="{x0:.0f}" y1="{y_lin:.1f}" x2="{x0 + 44 * esc:.0f}" y2="{y_lin:.1f}" stroke="{CIANO}" stroke-width="{2 * esc:.1f}"/>')
    cls_lin = ' class="flui"' if animado else ""
    texto.append(
        f'<line x1="{x0 + 52 * esc:.0f}" y1="{y_lin:.1f}" x2="{inicio_rede + 40:.0f}" y2="{y_lin:.1f}" stroke="{VERDE}" stroke-width="1" '
        f'stroke-dasharray="2 7" opacity=".7"{cls_lin} style="animation-duration:14s"/>'
    )
    texto.append(
        f'<text x="{x0:.0f}" y="{y_frase + (16 if social else 10) * esc:.0f}" font-family="{PILHA_TITULO}" font-size="{tam_frase:.1f}" fill="{CINZA}">{escape(frase)}</text>'
    )
    if social:
        texto.append(
            f'<text x="{x0:.0f}" y="{y_frase + 66:.0f}" font-family="{PILHA_TITULO}" font-size="22" fill="{CINZA}" opacity=".8">{escape(complemento)}</text>'
        )
        texto.append(
            f'<text x="{x0:.0f}" y="{altura - 64}" font-family="{PILHA_MONO}" font-size="16" font-weight="500" letter-spacing="2" fill="{VERDE}">{endereco}</text>'
        )
    partes.append("".join(texto))

    if animado:
        estilo.append(
            ".flui{animation:flui linear infinite}@keyframes flui{to{stroke-dashoffset:-400}}"
            ".pacote{animation:flui linear infinite}"
            ".forma{stroke-dashoffset:var(--l);animation:forma ease-in-out infinite}"
            "@keyframes forma{0%{stroke-dashoffset:var(--l);opacity:0}35%,70%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:calc(var(--l)*-1);opacity:0}}"
            ".pulso{transform-box:fill-box;transform-origin:center;animation:pulso ease-out infinite}"
            "@keyframes pulso{0%{transform:scale(1);opacity:.9}100%{transform:scale(5);opacity:0}}"
            ".deriva{animation:d0 ease-in-out infinite alternate}"
            ".d1{animation-name:d1}.d2{animation-name:d2}.d3{animation-name:d3}"
            "@keyframes d0{to{transform:translate(18px,-8px)}}@keyframes d1{to{transform:translate(-14px,10px)}}"
            "@keyframes d2{to{transform:translate(22px,6px)}}@keyframes d3{to{transform:translate(-10px,-12px)}}"
            ".gira{animation:gira 60s linear infinite}@keyframes gira{to{transform:rotate(360deg)}}"
            ".barra{transform-box:fill-box;transform-origin:bottom;animation:barra 4.8s ease-in-out infinite alternate}"
            "@keyframes barra{0%{transform:scaleY(.55)}100%{transform:scaleY(1)}}"
            "@media (prefers-reduced-motion:reduce){*{animation:none!important}.forma{stroke-dashoffset:0}}"
        )

    titulo = "Thalissa Silva · DATA//FLUX"
    desc = f"{nome}. {frase} Arte generativa com partículas, conexões e linhas de dados em movimento."
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{largura}" height="{altura}" viewBox="0 0 {largura} {altura}" role="img" aria-labelledby="t d">'
        f'<title id="t">{escape(titulo)}</title><desc id="d">{escape(desc)}</desc>'
        f'<style>{css_fontes}{"".join(estilo)}</style><defs>{"".join(defs)}</defs>'
        f'<g clip-path="url(#moldura)">{"".join(partes)}</g>'
        f'<rect x=".5" y=".5" width="{largura - 1}" height="{altura - 1}" rx="{16 * esc:.0f}" fill="none" stroke="{GRAFITE2}"/>'
        f"</svg>"
    )


# ---------------------------------------------------------------- cartões de projeto
def quebrar(texto: str, tam: float, largura: float) -> list[str]:
    media = tam * 0.53
    max_c = int(largura / media)
    linhas, atual = [], ""
    for p in texto.split():
        if len(atual) + len(p) + 1 > max_c and atual:
            linhas.append(atual)
            atual = p
        else:
            atual = f"{atual} {p}".strip()
    if atual:
        linhas.append(atual)
    return linhas


def assinatura(slug: str, cx: float, cy: float, animado: bool) -> str:
    """Pequena rede gerada a partir do nome do projeto: cada cartão tem a sua."""
    r = random.Random(sum(ord(c) * (i + 1) for i, c in enumerate(slug)))
    nos = [(cx + r.uniform(-44, 44), cy + r.uniform(-26, 26)) for _ in range(9)]
    linhas = []
    for i, a in enumerate(nos):
        for j, b in enumerate(nos):
            if j > i and math.dist(a, b) < 36:
                linhas.append(f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}"/>')
    pts = "".join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r.uniform(1.2, 2.4):.1f}"/>' for x, y in nos[1:])
    hx, hy = nos[0]
    pulso = (f'<circle cx="{hx:.1f}" cy="{hy:.1f}" r="3" fill="none" stroke="{CIANO}" class="pulso"/>' if animado else "")
    return (f'<g stroke="{VERDE}" stroke-width=".8" opacity=".7">{"".join(linhas)}</g>'
            f'<g fill="{VERDE}">{pts}</g><circle cx="{hx:.1f}" cy="{hy:.1f}" r="3" fill="{CIANO}"/>{pulso}')


def cartao(p: dict) -> str:
    W, H = 560, 250
    nome = p["nome"]
    resumo = quebrar(p["resumo"], 15, W - 64)[:3]
    techs = p["tecnologias"][:5]
    status = p["status"]["rotulo"].upper()
    cat = p["categoria"].upper()
    texto_mono = cat + status + "".join(techs) + "0123456789/"
    css = "".join([
        fonte_embutida("grotesk", 700, nome, "DF Grotesk"),
        fonte_embutida("grotesk", 400, " ".join(resumo), "DF Grotesk"),
        fonte_embutida("mono", 500, texto_mono, "DF Mono"),
    ])
    cor_status = CIANO if p["status"]["tipo"] in ("online", "concluido") else CINZA
    chips, x = [], 32
    for t in techs:
        w = len(t) * 6.9 + 20
        if x + w > W - 150:
            break
        chips.append(
            f'<rect x="{x:.1f}" y="{H - 52}" width="{w:.1f}" height="24" rx="4" fill="none" stroke="{GRAFITE2}"/>'
            f'<text x="{x + w / 2:.1f}" y="{H - 35.5}" text-anchor="middle">{escape(t)}</text>'
        )
        x += w + 8
    linhas_resumo = "".join(
        f'<tspan x="32" dy="{0 if i == 0 else 22}">{escape(l)}</tspan>' for i, l in enumerate(resumo)
    )
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" role="img" aria-label="{escape(nome)}: {escape(p["resumo"])}">'
        f'<style>{css}.pulso{{transform-box:fill-box;transform-origin:center;animation:pulso 3.6s ease-out infinite}}'
        f'@keyframes pulso{{0%{{transform:scale(1);opacity:.9}}100%{{transform:scale(4);opacity:0}}}}'
        f'@media (prefers-reduced-motion:reduce){{.pulso{{animation:none;opacity:0}}}}</style>'
        f'<rect x=".5" y=".5" width="{W - 1}" height="{H - 1}" rx="12" fill="{GRAFITE}" stroke="{GRAFITE2}"/>'
        f'<rect x="32" y="0" width="40" height="2" fill="{CIANO}"/>'
        f'{assinatura(p["slug"], W - 84, H - 50, True)}'
        f'<text x="32" y="44" font-family="{PILHA_MONO}" font-size="11.5" font-weight="500" letter-spacing="1.6" fill="{CINZA}">{escape(cat)}</text>'
        f'<text x="32" y="84" font-family="{PILHA_TITULO}" font-size="27" font-weight="700" fill="{BRANCO}">{escape(nome)}</text>'
        f'<text x="32" y="118" font-family="{PILHA_TITULO}" font-size="15" fill="{CINZA}">{linhas_resumo}</text>'
        f'<g font-family="{PILHA_MONO}" font-size="11.5" font-weight="500" fill="{CINZA}">{"".join(chips)}</g>'
        f'<circle cx="{W - 32 - len(status) * 8.3 - 12:.1f}" cy="{40}" r="3.5" fill="{cor_status}"/>'
        f'<text x="{W - 32}" y="44" text-anchor="end" font-family="{PILHA_MONO}" font-size="11.5" font-weight="500" letter-spacing="1" fill="{BRANCO}">{escape(status)}</text>'
        f"</svg>"
    )


# ---------------------------------------------------------------- favicon
def favicon() -> str:
    # as duas barras de DATA//FLUX, sem símbolo inventado
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
        f'<rect width="64" height="64" rx="14" fill="{PRETO}"/><rect x="1" y="1" width="62" height="62" rx="13" fill="none" stroke="{GRAFITE2}" stroke-width="2"/>'
        f'<path d="M24 48 L34 16 M36 48 L46 16" stroke="{CIANO}" stroke-width="6" stroke-linecap="round"/>'
        f'<circle cx="16" cy="44" r="3.5" fill="{VERDE}"/></svg>'
    )


# ---------------------------------------------------------------- PNG via Chrome
def png(svg: str, largura: int, altura: int, destino: str, escala: int = 2) -> None:
    chrome = shutil.which("google-chrome") or shutil.which("chromium") or shutil.which("chrome")
    if not chrome:
        print("Chrome não encontrado: PNG não gerado", destino)
        return
    with tempfile.TemporaryDirectory() as tmp:
        html = os.path.join(tmp, "p.html")
        with open(html, "w") as f:
            f.write(f'<!doctype html><html><body style="margin:0;background:{PRETO}">{svg}</body></html>')
        saida = os.path.join(tmp, "s.png")
        subprocess.run(
            [chrome, "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
             f"--force-device-scale-factor={escala}", f"--window-size={largura},{altura}",
             f"--screenshot={saida}", "file://" + html],
            check=True, capture_output=True, timeout=120,
        )
        try:
            from PIL import Image
            Image.open(saida).convert("RGB").save(destino, optimize=True)
        except ImportError:
            shutil.copy(saida, destino)
    print("ok", os.path.relpath(destino, RAIZ))


def salvar(caminho: str, conteudo: str) -> None:
    os.makedirs(os.path.dirname(caminho), exist_ok=True)
    with open(caminho, "w", encoding="utf-8") as f:
        f.write(conteudo)
    print("ok", os.path.relpath(caminho, RAIZ), f"{len(conteudo.encode()) / 1024:.1f} KB")


def main() -> None:
    a = lambda *p: os.path.join(RAIZ, *p)
    salvar(a("assets", "banner.svg"), banner())
    with open(a("portfolio", "src", "data", "projects.json"), encoding="utf-8") as f:
        projetos = json.load(f)
    for p in projetos:
        salvar(a("assets", "cards", f'{p["card"]}.svg'), cartao(p))
    salvar(a("portfolio", "public", "favicon.svg"), favicon())
    if "--png" in sys.argv:
        png(banner(animado=False), 1200, 300, a("assets", "banner-fallback.png"))
        png(banner(1280, 640, animado=False, social=True), 1280, 640, a("assets", "social-preview.png"), escala=1)
        shutil.copy(a("assets", "social-preview.png"), a("portfolio", "public", "og.png"))


if __name__ == "__main__":
    main()
