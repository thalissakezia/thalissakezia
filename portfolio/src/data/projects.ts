import dados from "./projects.json";

/**
 * Os projetos ficam em projects.json. O mesmo arquivo alimenta os cartões do README
 * (identidade/gerar.py), então perfil e portfólio mostram sempre as mesmas informações.
 */
export type TipoStatus = "online" | "concluido" | "evolucao" | "pausado";

export interface Projeto {
  slug: string;
  nome: string;
  resumo: string;
  problema: string;
  objetivo: string;
  funcionalidades: string[];
  tecnologias: string[];
  contexto: string | null;
  repo: string;
  demo: string | null;
  demoNota: string | null;
  status: { rotulo: string; tipo: TipoStatus };
  categoria: string;
  imagem: string | null;
  imagemPequena?: string;
  imagemAlt?: string;
  card: string;
}

export const projetos = dados as Projeto[];
