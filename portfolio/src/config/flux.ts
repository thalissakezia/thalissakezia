/**
 * DATA//FLUX: tokens visuais e parâmetros do campo generativo.
 * As mesmas cores estão em src/styles/tokens.css e em identidade/gerar.py.
 */
export const paleta = {
  preto: "#080B0D",
  grafite: "#171D20",
  grafite2: "#20282B",
  ciano: "#48F0C1",
  verde: "#1D9F89",
  verdeEscuro: "#123A35",
  branco: "#E8F0EF",
  cinza: "#849397",
} as const;

/** Converte #RRGGBB em "r,g,b" para montar rgba() rapidamente no canvas. */
export function rgb(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
}

export interface FluxConfig {
  /** px² de tela por partícula: quanto maior, menos partículas */
  areaPorParticula: number;
  minParticulas: number;
  maxParticulas: number;
  /** distância máxima para desenhar uma conexão entre dois nós */
  distanciaConexao: number;
  /** raio de influência do cursor */
  raioCursor: number;
  /** força com que o cursor afasta as partículas */
  forcaCursor: number;
  /** velocidade base do fluxo (px por quadro a 60 fps) */
  velocidade: number;
  /** número de ondas de dados desenhadas no fundo */
  ondas: number;
  /** desenha a estrutura geométrica que se transforma */
  estrutura: boolean;
  /** desenha o histograma da distribuição das partículas */
  histograma: boolean;
  /** limite do devicePixelRatio */
  dprMaximo: number;
}

export const configHero: FluxConfig = {
  areaPorParticula: 9000,
  minParticulas: 45,
  maxParticulas: 170,
  distanciaConexao: 118,
  raioCursor: 170,
  forcaCursor: 0.9,
  velocidade: 0.42,
  ondas: 6,
  estrutura: true,
  histograma: true,
  dprMaximo: 1.75,
};

export const configContato: FluxConfig = {
  ...configHero,
  areaPorParticula: 15000,
  maxParticulas: 90,
  ondas: 4,
  estrutura: false,
  histograma: false,
};
