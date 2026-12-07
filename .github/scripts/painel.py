"""Gera o painel de atividade (dist/painel.svg) com dados públicos do GitHub.

Roda no GitHub Actions com o GITHUB_TOKEN do próprio workflow. Sem serviços externos.
"""
import datetime as dt
import html
import json
import os
import sys
import urllib.request
from collections import Counter

USER = os.environ.get("GH_USER", "thalissakezia")
TOKEN = os.environ.get("GITHUB_TOKEN", "")
FONT = "'Space Grotesk','Segoe UI','Helvetica Neue',Arial,sans-serif"
# Paleta DATA//FLUX (ver identidade/README.md)
INK, PINK, ROSE, SKY, GOLD, MUTED = "#E8F0EF", "#48F0C1", "#20282B", "#1D9F89", "#123A35", "#849397"
CORES = ["#48F0C1", "#1D9F89", "#E8F0EF", "#849397", "#2E6B60", "#20282B"]
NOMES = {"Jupyter Notebook": "Notebooks", "HTML": "HTML", "CSS": "CSS"}


def api(url, data=None):
    req = urllib.request.Request(url, data=json.dumps(data).encode() if data else None)
    req.add_header("Authorization", f"Bearer {TOKEN}")
    req.add_header("Accept", "application/vnd.github+json")
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def coletar():
    repos = [r for r in api(f"https://api.github.com/users/{USER}/repos?type=owner&per_page=100")
             if not r["fork"] and not r["archived"] and r["name"] != USER]
    linguagens = Counter()
    for r in repos:
        linguagens.update(api(r["languages_url"]))
    q = """query($u:String!){user(login:$u){contributionsCollection{contributionCalendar{
      totalContributions weeks{contributionDays{date contributionCount}}}}}}"""
    cal = api("https://api.github.com/graphql", {"query": q, "variables": {"u": USER}})
    cal = cal["data"]["user"]["contributionsCollection"]["contributionCalendar"]
    dias = [(d["date"], d["contributionCount"]) for w in cal["weeks"] for d in w["contributionDays"]]
    return len(repos), linguagens, cal["totalContributions"], dias


def sequencias(dias):
    maior = atual = 0
    for _, n in dias:
        atual = atual + 1 if n else 0
        maior = max(maior, atual)
    # sequência atual: hoje sem contribuição ainda não quebra a sequência
    seq = 0
    lista = list(dias)
    if lista and lista[-1][1] == 0:
        lista = lista[:-1]
    for _, n in reversed(lista):
        if not n:
            break
        seq += 1
    return seq, maior


def svg(n_repos, linguagens, total, dias):
    atual, maior = sequencias(dias)
    tiles = [(f"{total}", "contribuições no último ano"), (f"{atual} dia{'s' if atual != 1 else ''}", "sequência atual"),
             (f"{maior} dias", "maior sequência"), (f"{n_repos}", "projetos públicos próprios")]
    g = ""
    for i, (v, rot) in enumerate(tiles):
        x, y = 24 + (i % 2) * 196, 62 + (i // 2) * 84
        g += (f'<g class="k" style="animation-delay:{i*.15:.2f}s"><rect x="{x}" y="{y}" width="184" height="72" rx="12" fill="#080B0D" stroke="{ROSE}"/>'
              f'<text x="{x+16}" y="{y+34}" font-size="24" font-weight="800" fill="{INK}">{html.escape(v)}</text>'
              f'<text x="{x+16}" y="{y+56}" font-size="12.5" fill="{MUTED}">{rot}</text></g>')
    soma = sum(linguagens.values()) or 1
    top = linguagens.most_common(6)
    x0, w = 452, 364
    barra, leg, x = "", "", x0
    for i, (nome, b) in enumerate(top):
        larg = w * b / soma
        barra += f'<rect class="seg" style="animation-delay:{.3+i*.12:.2f}s" x="{x:.1f}" y="70" width="{larg:.1f}" height="16" fill="{CORES[i]}"/>'
        x += larg
        lx, ly = x0 + (i % 2) * 186, 116 + (i // 2) * 30
        leg += (f'<circle cx="{lx+6}" cy="{ly-4}" r="6" fill="{CORES[i]}"/>'
                f'<text x="{lx+18}" y="{ly}" font-size="14" fill="{INK}">{html.escape(NOMES.get(nome, nome))} '
                f'<tspan fill="{MUTED}">{100*b/soma:.0f}%</tspan></text>')
    hoje = dt.date.today().strftime("%d/%m/%Y")
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="840" height="240" viewBox="0 0 840 240" role="img" aria-label="Painel de atividade no GitHub">
<style>.k{{animation:up .7s ease both}}.seg{{transform-box:fill-box;transform-origin:left;animation:grow 1s ease both}}
@keyframes up{{from{{opacity:0;transform:translateY(8px)}}}}@keyframes grow{{from{{transform:scaleX(0)}}}}
@media (prefers-reduced-motion:reduce){{.k,.seg{{animation:none}}}}</style>
<defs><clipPath id="cb"><rect x="{x0}" y="70" width="{w}" height="16" rx="8"/></clipPath></defs>
<g font-family="{FONT}">
<rect x="1" y="1" width="838" height="238" rx="16" fill="#171D20" stroke="{ROSE}"/>
<text x="24" y="40" font-size="18" font-weight="700" fill="{INK}">Atividade no GitHub</text>
<text x="{x0}" y="40" font-size="18" font-weight="700" fill="{INK}">Linguagens nos meus projetos</text>
{g}
<g clip-path="url(#cb)"><rect x="{x0}" y="70" width="{w}" height="16" fill="#20282B"/>{barra}</g>
{leg}
<text x="816" y="226" font-size="11" text-anchor="end" fill="{MUTED}">dados públicos do GitHub · atualizado em {hoje}</text>
</g></svg>'''


if __name__ == "__main__":
    os.makedirs("dist", exist_ok=True)
    dados = json.load(open(sys.argv[1])) if len(sys.argv) > 1 else None
    if dados:  # teste local com dados de exemplo
        res = (dados["repos"], Counter(dados["langs"]), dados["total"], [tuple(d) for d in dados["dias"]])
    else:
        res = coletar()
    open("dist/painel.svg", "w").write(svg(*res))
    print("painel ok")
