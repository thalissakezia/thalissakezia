import { paleta, rgb, type FluxConfig } from "../config/flux";

/**
 * Campo generativo DATA//FLUX (Canvas 2D).
 *
 * Regras do sistema:
 * - Cada partícula tem profundidade z (0.35–1). z controla tamanho, brilho e velocidade (paralaxe).
 * - O fluxo corre da esquerda para a direita; a direção local vem de ondas senoidais sobrepostas
 *   que mudam devagar com o tempo, então o movimento é orgânico mas previsível.
 * - Nós próximos se conectam; a opacidade da linha cai com a distância. As conexões se formam e
 *   desaparecem sozinhas conforme as partículas se movem.
 * - O cursor (ou o toque) cria uma perturbação: afasta as partículas, torce o fluxo e liga os nós
 *   próximos a ele.
 * - Uma estrutura geométrica de 12 vértices alterna entre estrela e polígono regular.
 * - Um histograma no rodapé mostra a distribuição real das partículas no eixo x.
 *
 * Desempenho: grade espacial para as conexões, linhas agrupadas por faixa de opacidade,
 * devicePixelRatio limitado, redução automática de partículas quando o quadro fica lento,
 * pausa quando a aba está em segundo plano ou o canvas sai da tela.
 */

interface Particula {
  x: number;
  y: number;
  vx: number;
  vy: number;
  z: number;
  destaque: boolean;
}

interface Pulso {
  x: number;
  y: number;
  t: number;
}

export interface Leitura {
  nos: number;
  conexoes: number;
  fluxo: number;
}

export interface FluxOptions {
  config: FluxConfig;
  movimentoReduzido: boolean;
  /** chamado ~4x por segundo com números do próprio campo */
  aoLer?: (l: Leitura) => void;
}

const C = {
  ciano: rgb(paleta.ciano),
  verde: rgb(paleta.verde),
  verdeEscuro: rgb(paleta.verdeEscuro),
  branco: rgb(paleta.branco),
  cinza: rgb(paleta.cinza),
};

const FAIXAS = 4; // faixas de opacidade para agrupar o desenho das conexões

export class FluxField {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private cfg: FluxConfig;
  private reduzido: boolean;
  private aoLer?: (l: Leitura) => void;

  private w = 0;
  private h = 0;
  private dpr = 1;
  private particulas: Particula[] = [];
  private alvoParticulas = 0;
  private pulsos: Pulso[] = [];
  private histo: Float32Array = new Float32Array(32);

  private cursor = { x: -9999, y: -9999, ativo: false, sx: -9999, sy: -9999 };
  private raf = 0;
  private rodando = false;
  private visivel = true;
  private abaAtiva = true;
  private t = 0;
  private ultimo = 0;
  private mediaQuadro = 16;
  private ultimaLeitura = 0;
  private conexoes = 0;
  private fator = 1;

  private observador?: IntersectionObserver;
  private redim?: ResizeObserver;
  private limpezas: Array<() => void> = [];

  constructor(canvas: HTMLCanvasElement, opts: FluxOptions) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) throw new Error("Canvas 2D indisponível");
    this.ctx = ctx;
    this.cfg = opts.config;
    this.reduzido = opts.movimentoReduzido;
    this.aoLer = opts.aoLer;

    // menos trabalho em aparelhos modestos e telas de toque
    const nucleos = navigator.hardwareConcurrency || 4;
    const toque = window.matchMedia("(pointer: coarse)").matches;
    if (nucleos <= 4) this.fator *= 0.75;
    if (toque) this.fator *= 0.65;

    this.redimensionar();
    this.ligarEventos();
    if (this.reduzido) {
      this.estatico();
    } else {
      this.iniciar();
    }
  }

  // ------------------------------------------------------------ ciclo de vida
  private ligarEventos() {
    const host = this.canvas.parentElement ?? this.canvas;

    this.redim = new ResizeObserver(() => {
      this.redimensionar();
      if (this.reduzido) this.estatico();
    });
    this.redim.observe(host);

    this.observador = new IntersectionObserver(
      ([e]) => {
        this.visivel = e.isIntersecting;
        this.atualizarExecucao();
      },
      { threshold: 0 },
    );
    this.observador.observe(this.canvas);

    const aoVisibilidade = () => {
      this.abaAtiva = document.visibilityState === "visible";
      this.atualizarExecucao();
    };
    document.addEventListener("visibilitychange", aoVisibilidade);
    this.limpezas.push(() => document.removeEventListener("visibilitychange", aoVisibilidade));

    // o canvas fica atrás do conteúdo (pointer-events: none), então ouvimos o elemento pai
    const mover = (ev: PointerEvent) => {
      if (ev.pointerType === "touch") return; // no toque, só o pulso do toque
      const r = this.canvas.getBoundingClientRect();
      this.cursor.x = ev.clientX - r.left;
      this.cursor.y = ev.clientY - r.top;
      this.cursor.ativo = true;
    };
    const sair = () => {
      this.cursor.ativo = false;
    };
    const tocar = (ev: PointerEvent) => {
      const alvo = ev.target as HTMLElement | null;
      if (alvo?.closest("a,button,input,textarea,select,summary")) return;
      const r = this.canvas.getBoundingClientRect();
      this.pulsos.push({ x: ev.clientX - r.left, y: ev.clientY - r.top, t: 0 });
      if (this.pulsos.length > 4) this.pulsos.shift();
    };
    host.addEventListener("pointermove", mover as EventListener, { passive: true });
    host.addEventListener("pointerleave", sair, { passive: true });
    host.addEventListener("pointerdown", tocar as EventListener, { passive: true });
    this.limpezas.push(() => {
      host.removeEventListener("pointermove", mover as EventListener);
      host.removeEventListener("pointerleave", sair);
      host.removeEventListener("pointerdown", tocar as EventListener);
    });
  }

  private atualizarExecucao() {
    if (this.reduzido) return;
    if (this.visivel && this.abaAtiva) this.iniciar();
    else this.parar();
  }

  private iniciar() {
    if (this.rodando) return;
    this.rodando = true;
    this.ultimo = performance.now();
    this.raf = requestAnimationFrame(this.quadro);
  }

  private parar() {
    this.rodando = false;
    cancelAnimationFrame(this.raf);
  }

  destroy() {
    this.parar();
    this.observador?.disconnect();
    this.redim?.disconnect();
    this.limpezas.forEach((f) => f());
    this.limpezas = [];
  }

  // ------------------------------------------------------------ tamanho e população
  private redimensionar() {
    const r = this.canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width));
    const h = Math.max(1, Math.round(r.height));
    const dpr = Math.min(window.devicePixelRatio || 1, this.cfg.dprMaximo);
    if (w === this.w && h === this.h && dpr === this.dpr) return;
    const escalaX = this.w ? w / this.w : 1;
    const escalaY = this.h ? h / this.h : 1;
    this.w = w;
    this.h = h;
    this.dpr = dpr;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const p of this.particulas) {
      p.x *= escalaX;
      p.y *= escalaY;
    }
    this.alvoParticulas = this.calcularAlvo();
    this.ajustarPopulacao();
  }

  private calcularAlvo() {
    const { areaPorParticula, minParticulas, maxParticulas } = this.cfg;
    const n = ((this.w * this.h) / areaPorParticula) * this.fator;
    return Math.round(Math.min(maxParticulas, Math.max(minParticulas * this.fator, n)));
  }

  private nova(xAleatorio = true): Particula {
    const z = 0.35 + Math.random() * 0.65;
    return {
      x: xAleatorio ? Math.random() * this.w : -10,
      y: Math.random() * this.h,
      vx: 0,
      vy: 0,
      z,
      destaque: Math.random() < 0.07,
    };
  }

  private ajustarPopulacao() {
    while (this.particulas.length < this.alvoParticulas) this.particulas.push(this.nova());
    if (this.particulas.length > this.alvoParticulas) this.particulas.length = this.alvoParticulas;
  }

  // ------------------------------------------------------------ simulação
  /** direção do fluxo no ponto (x, y): ondas sobrepostas que mudam devagar */
  private angulo(x: number, y: number) {
    const t = this.t * 0.00012;
    return (
      Math.sin(x * 0.0042 + t * 3.1) * 0.55 +
      Math.cos(y * 0.006 - t * 2.3) * 0.45 +
      Math.sin((x + y) * 0.0021 + t) * 0.35
    ) * 0.62;
  }

  private passo(dt: number) {
    const { velocidade, raioCursor, forcaCursor } = this.cfg;
    const k = dt / 16.67;
    // cursor suavizado: os elementos acompanham o movimento com atraso
    if (this.cursor.ativo) {
      this.cursor.sx += (this.cursor.x - this.cursor.sx) * Math.min(1, 0.18 * k);
      this.cursor.sy += (this.cursor.y - this.cursor.sy) * Math.min(1, 0.18 * k);
      if (this.cursor.sx < -9000) {
        this.cursor.sx = this.cursor.x;
        this.cursor.sy = this.cursor.y;
      }
    }
    const r2 = raioCursor * raioCursor;

    for (const p of this.particulas) {
      const a = this.angulo(p.x, p.y);
      const v = velocidade * (0.4 + p.z);
      const ax = Math.cos(a) * v;
      const ay = Math.sin(a) * v;
      p.vx += (ax - p.vx) * 0.06 * k;
      p.vy += (ay - p.vy) * 0.06 * k;

      if (this.cursor.ativo) {
        const dx = p.x - this.cursor.sx;
        const dy = p.y - this.cursor.sy;
        const d2 = dx * dx + dy * dy;
        if (d2 < r2 && d2 > 1) {
          const d = Math.sqrt(d2);
          const f = (1 - d / raioCursor) * forcaCursor * p.z;
          // afasta e torce levemente (redemoinho)
          p.vx += ((dx / d) * f + (-dy / d) * f * 0.5) * 0.35 * k;
          p.vy += ((dy / d) * f + (dx / d) * f * 0.5) * 0.35 * k;
        }
      }
      for (const pu of this.pulsos) {
        const dx = p.x - pu.x;
        const dy = p.y - pu.y;
        const d = Math.sqrt(dx * dx + dy * dy) || 1;
        const frente = pu.t * 0.45; // raio da onda em px
        const banda = Math.abs(d - frente);
        if (banda < 40) {
          const f = (1 - banda / 40) * (1 - pu.t / 900) * 1.4;
          p.vx += (dx / d) * f * k;
          p.vy += (dy / d) * f * k;
        }
      }

      p.x += p.vx * k;
      p.y += p.vy * k;

      // reentrada: o dado que sai pela direita volta pela esquerda
      if (p.x > this.w + 20) {
        p.x = -20;
        p.y = Math.random() * this.h;
      } else if (p.x < -30) {
        p.x = this.w + 10;
      }
      if (p.y < -20) p.y = this.h + 10;
      else if (p.y > this.h + 20) p.y = -10;
    }

    for (const pu of this.pulsos) pu.t += dt;
    this.pulsos = this.pulsos.filter((pu) => pu.t < 900);
  }

  // ------------------------------------------------------------ desenho
  private desenhar() {
    const { ctx, w, h } = this;
    ctx.clearRect(0, 0, w, h);
    this.desenharOndas();
    if (this.cfg.estrutura) this.desenharEstrutura();
    this.desenharConexoes();
    this.desenharParticulas();
    this.desenharPulsos();
    if (this.cfg.histograma) this.desenharHistograma();
  }

  private desenharOndas() {
    const { ctx, w, h } = this;
    const n = this.cfg.ondas;
    const t = this.t * 0.00025;
    ctx.lineWidth = 1;
    for (let i = 0; i < n; i++) {
      const base = h * (0.25 + (0.62 * i) / Math.max(1, n - 1));
      const amp = 26 + (i % 3) * 10;
      ctx.beginPath();
      for (let x = -10; x <= w + 10; x += 14) {
        const y =
          base +
          Math.sin(x * 0.0045 + t * (1 + i * 0.13) + i) * amp +
          Math.sin(x * 0.011 - t * 1.7 + i * 2.1) * amp * 0.25;
        if (x === -10) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(${C.verde},${0.1 + (i % 2) * 0.05})`;
      ctx.stroke();

      // pacote de dados viajando pela onda
      const px = ((this.t * 0.06 * (1 + i * 0.17) + i * 300) % (w + 200)) - 100;
      const py = base + Math.sin(px * 0.0045 + t * (1 + i * 0.13) + i) * amp + Math.sin(px * 0.011 - t * 1.7 + i * 2.1) * amp * 0.25;
      const g = ctx.createRadialGradient(px, py, 0, px, py, 14);
      g.addColorStop(0, `rgba(${C.ciano},0.55)`);
      g.addColorStop(1, `rgba(${C.ciano},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(px - 14, py - 14, 28, 28);
    }
  }

  private desenharEstrutura() {
    const { ctx, w, h } = this;
    if (w < 760) return; // no celular a estrutura disputaria espaço com o texto
    const cx = w * 0.78 + (this.cursor.ativo ? (this.cursor.sx - w * 0.78) * 0.03 : 0);
    const cy = h * 0.46 + (this.cursor.ativo ? (this.cursor.sy - h * 0.46) * 0.03 : 0);
    const R = Math.min(170, h * 0.24);
    // morph contínuo entre estrela e polígono regular
    const fase = (Math.sin(this.t * 0.00035) + 1) / 2;
    const giro = this.t * 0.00004;
    const r1 = R;
    const r2 = R * (0.5 + 0.5 * fase);
    ctx.beginPath();
    for (let i = 0; i <= 12; i++) {
      const a = giro + (i * Math.PI) / 6;
      const rr = i % 2 === 0 ? r1 : r2;
      const x = cx + Math.cos(a) * rr;
      const y = cy + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = `rgba(${C.verde},0.5)`;
    ctx.lineWidth = 1;
    ctx.stroke();

    // anel pontilhado que gira no sentido contrário
    ctx.fillStyle = `rgba(${C.cinza},0.55)`;
    for (let i = 0; i < 36; i++) {
      const a = -giro * 2 + (i * Math.PI) / 18;
      ctx.fillRect(cx + Math.cos(a) * R * 1.28 - 1, cy + Math.sin(a) * R * 1.28 - 1, 2, 2);
    }
    ctx.beginPath();
    ctx.arc(cx, cy, 3, 0, Math.PI * 2);
    ctx.fillStyle = `rgb(${C.ciano})`;
    ctx.fill();
  }

  private desenharConexoes() {
    const { ctx } = this;
    const L = this.cfg.distanciaConexao;
    const L2 = L * L;
    const ps = this.particulas;
    // grade espacial: cada célula tem o tamanho da distância de conexão
    const cols = Math.ceil(this.w / L) + 2;
    const grade = new Map<number, number[]>();
    for (let i = 0; i < ps.length; i++) {
      const cx = Math.floor(ps[i].x / L) + 1;
      const cy = Math.floor(ps[i].y / L) + 1;
      const chave = cy * cols + cx;
      const cel = grade.get(chave);
      if (cel) cel.push(i);
      else grade.set(chave, [i]);
    }

    const faixas: Path2D[] = Array.from({ length: FAIXAS }, () => new Path2D());
    let total = 0;
    for (let i = 0; i < ps.length; i++) {
      const a = ps[i];
      const cx = Math.floor(a.x / L) + 1;
      const cy = Math.floor(a.y / L) + 1;
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          const cel = grade.get((cy + oy) * cols + cx + ox);
          if (!cel) continue;
          for (const j of cel) {
            if (j <= i) continue;
            const b = ps[j];
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            const d2 = dx * dx + dy * dy;
            if (d2 > L2) continue;
            const prox = 1 - Math.sqrt(d2) / L;
            const intensidade = prox * (a.z + b.z) * 0.5;
            const f = Math.min(FAIXAS - 1, Math.floor(intensidade * FAIXAS));
            faixas[f].moveTo(a.x, a.y);
            faixas[f].lineTo(b.x, b.y);
            total++;
          }
        }
      }
    }
    ctx.lineWidth = 0.8;
    for (let f = 0; f < FAIXAS; f++) {
      ctx.strokeStyle = `rgba(${C.verde},${0.06 + f * 0.11})`;
      ctx.stroke(faixas[f]);
    }

    // conexões com o cursor: os nós próximos se reorganizam em torno dele
    if (this.cursor.ativo) {
      const R = this.cfg.raioCursor;
      const R2 = R * R;
      const p = new Path2D();
      let n = 0;
      for (const a of ps) {
        const dx = a.x - this.cursor.sx;
        const dy = a.y - this.cursor.sy;
        if (dx * dx + dy * dy < R2) {
          p.moveTo(this.cursor.sx, this.cursor.sy);
          p.lineTo(a.x, a.y);
          if (++n > 14) break;
        }
      }
      ctx.strokeStyle = `rgba(${C.ciano},0.22)`;
      ctx.stroke(p);
      total += n;
    }
    this.conexoes = total;
  }

  private desenharParticulas() {
    const { ctx } = this;
    this.histo.fill(0);
    const bins = this.histo.length;
    for (const p of this.particulas) {
      const r = 0.6 + p.z * 1.8;
      if (p.destaque) {
        ctx.fillStyle = `rgba(${C.ciano},${0.5 + p.z * 0.5})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r + 0.6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = p.z > 0.85 ? `rgba(${C.branco},${p.z * 0.75})` : `rgba(${C.cinza},${0.25 + p.z * 0.5})`;
        ctx.fillRect(p.x - r / 2, p.y - r / 2, r, r);
      }
      const b = Math.floor((p.x / this.w) * bins);
      if (b >= 0 && b < bins) this.histo[b] += 1;
    }
  }

  private desenharPulsos() {
    const { ctx } = this;
    for (const pu of this.pulsos) {
      const r = pu.t * 0.45;
      ctx.beginPath();
      ctx.arc(pu.x, pu.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${C.ciano},${0.45 * (1 - pu.t / 900)})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  private suaveHisto?: Float32Array;
  private desenharHistograma() {
    const { ctx, w, h } = this;
    const n = this.histo.length;
    if (!this.suaveHisto) this.suaveHisto = new Float32Array(n);
    let max = 1;
    for (let i = 0; i < n; i++) {
      this.suaveHisto[i] += (this.histo[i] - this.suaveHisto[i]) * (this.reduzido ? 1 : 0.08);
      max = Math.max(max, this.suaveHisto[i]);
    }
    const largura = Math.min(260, w * 0.32);
    const x0 = w - largura - 28;
    const base = h - 28;
    const bw = largura / n;
    ctx.fillStyle = `rgba(${C.verdeEscuro},0.9)`;
    for (let i = 0; i < n; i++) {
      const bh = 4 + (this.suaveHisto[i] / max) * 36;
      ctx.fillRect(x0 + i * bw, base - bh, Math.max(1, bw - 2), bh);
    }
  }

  // ------------------------------------------------------------ laço principal
  private quadro = (agora: number) => {
    if (!this.rodando) return;
    const dt = Math.min(50, agora - this.ultimo || 16.67);
    this.ultimo = agora;
    this.t += dt;
    this.mediaQuadro += (dt - this.mediaQuadro) * 0.05;

    this.passo(dt);
    this.desenhar();
    this.adaptarQualidade();

    if (this.aoLer && agora - this.ultimaLeitura > 250) {
      this.ultimaLeitura = agora;
      const vel = this.particulas.reduce((s, p) => s + Math.hypot(p.vx, p.vy), 0) / Math.max(1, this.particulas.length);
      this.aoLer({ nos: this.particulas.length, conexoes: this.conexoes, fluxo: vel });
    }
    this.raf = requestAnimationFrame(this.quadro);
  };

  /** se o quadro passa de ~24 ms de forma consistente, reduz a população em 15% */
  private adaptarQualidade() {
    if (this.t < 2500) return;
    if (this.mediaQuadro > 24 && this.particulas.length > 30) {
      this.fator *= 0.85;
      this.alvoParticulas = this.calcularAlvo();
      this.ajustarPopulacao();
      this.mediaQuadro = 16;
    }
  }

  /** movimento reduzido: simula alguns segundos e desenha um único quadro estático */
  private estatico() {
    this.t = 4000;
    for (let i = 0; i < 120; i++) this.passo(16.67);
    this.pulsos = [];
    this.cursor.ativo = false;
    this.desenhar();
    this.aoLer?.({ nos: this.particulas.length, conexoes: this.conexoes, fluxo: 0 });
  }
}
