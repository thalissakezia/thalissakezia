/**
 * Conhecimentos, com o nível real de cada um.
 *
 * nivel:
 *   "intermediario" | "basico"  → nível declarado no currículo
 *   "pratica"                   → usado em projetos publicados, sem domínio profissional
 *   "experiencia"               → feito no trabalho (RealJF, 2022–2024)
 * evidencia: onde dá para conferir.
 */
export type Nivel = "intermediario" | "basico" | "pratica" | "experiencia";

export const rotulosNivel: Record<Nivel, { rotulo: string; descricao: string }> = {
  experiencia: { rotulo: "Experiência profissional", descricao: "Fiz isso no trabalho, de 2022 a 2024." },
  intermediario: { rotulo: "Intermediário", descricao: "Uso com autonomia no dia a dia." },
  basico: { rotulo: "Básico", descricao: "Conheço os fundamentos e sigo estudando." },
  pratica: { rotulo: "Uso prático em projetos", descricao: "Usei em projetos publicados; ainda não é domínio profissional." },
};

export interface Conhecimento {
  nome: string;
  nivel: Nivel;
  detalhe: string;
  evidencia?: string;
}

export interface Categoria {
  id: string;
  titulo: string;
  itens: Conhecimento[];
}

export const categorias: Categoria[] = [
  {
    id: "analise",
    titulo: "Análise e manipulação de dados",
    itens: [
      { nome: "Conferência e consolidação de dados", nivel: "experiencia", detalhe: "Atualizar, validar e consolidar informações em planilhas e sistemas.", evidencia: "RealJF" },
      { nome: "Excel", nivel: "intermediario", detalhe: "Fórmulas, tabelas dinâmicas, PROCV e PROCX, acompanhamento de metas." },
      { nome: "pandas", nivel: "pratica", detalhe: "Leitura, limpeza, agrupamento e consolidação de bases.", evidencia: "Lojas · Notas fiscais · AI Data Insight" },
    ],
  },
  {
    id: "bi",
    titulo: "Business Intelligence",
    itens: [
      { nome: "Indicadores e relatórios", nivel: "experiencia", detalhe: "Acompanhamento de indicadores operacionais, metas e projeções.", evidencia: "RealJF" },
      { nome: "Power BI", nivel: "basico", detalhe: "Dashboards, filtros e indicadores; curso em andamento.", evidencia: "Dashboard de vendas (CECIERJ)" },
      { nome: "Matplotlib, Seaborn e Folium", nivel: "pratica", detalhe: "Gráficos e mapa de vendas em análises exploratórias.", evidencia: "Lojas · AI Data Insight" },
    ],
  },
  {
    id: "banco",
    titulo: "Banco de dados",
    itens: [{ nome: "SQL", nivel: "basico", detalhe: "Consultas e manipulação de dados." }],
  },
  {
    id: "programacao",
    titulo: "Programação e automação",
    itens: [
      { nome: "Python", nivel: "pratica", detalhe: "Scripts, análises e aplicativos de dados.", evidencia: "Todos os projetos de dados" },
      { nome: "Streamlit", nivel: "pratica", detalhe: "Aplicativos web de dados publicados.", evidencia: "Notas fiscais · AI Data Insight" },
      { nome: "GitHub Actions", nivel: "pratica", detalhe: "Rotina automática com testes antes de cada execução.", evidencia: "Job Radar" },
      { nome: "HTML, CSS e JavaScript", nivel: "pratica", detalhe: "Painéis e ferramentas que rodam no navegador.", evidencia: "Preço Certo · Editor de PDF · Job Radar · painel de Lojas" },
    ],
  },
  {
    id: "ia",
    titulo: "Inteligência artificial",
    itens: [
      { nome: "Modelos de linguagem (LangChain, Groq)", nivel: "pratica", detalhe: "Perguntas em linguagem natural sobre resumos calculados dos dados.", evidencia: "Notas fiscais · AI Data Insight" },
      { nome: "scikit-learn", nivel: "pratica", detalhe: "Regressão e classificação: treino, avaliação e uso em dados novos.", evidencia: "AI Data Insight · Preço Certo (v1)" },
    ],
  },
];
