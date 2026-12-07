/**
 * Conteúdo profissional. Fonte: currículo publicado em thalissakezia.github.io.
 * Para atualizar textos, altere só este arquivo.
 */
export const perfil = {
  nome: "Thalissa Silva",
  rotulo: "Análise de dados · BI · Automação",
  frase: "Explorando dados. Construindo possibilidades.",
  complemento: "Análise de dados, visualização, automação e inteligência artificial.",
  apresentacao:
    "Formada em Análise e Desenvolvimento de Sistemas e pós-graduada em Business Intelligence, Big Data e Inteligência Artificial. Organizo, confiro e consolido dados, acompanho indicadores e construo ferramentas que respondem perguntas sobre eles.",
  links: {
    github: "https://github.com/thalissakezia",
    linkedin: "https://www.linkedin.com/in/thalissakezia",
    email: "thalissakezia.ti@gmail.com",
    curriculo: "https://thalissakezia.github.io/curriculo-thalissa-silva.pdf",
    curriculoSite: "https://thalissakezia.github.io",
  },
};

export const sobre = {
  paragrafos: [
    "Estou direcionando minha carreira para dados: análise, BI, indicadores, relatórios, automação e aplicações de inteligência artificial.",
    "Antes disso, trabalhei com rotina administrativa e vendas na RealJF Soluções Financeiras, de 2022 a 2024. Atualizava, conferia e validava informações em planilhas e sistemas, consolidava dados para as rotinas da equipe e acompanhava indicadores. Nas vendas, montei minhas próprias planilhas para calcular metas e projetar o resultado meu e da equipe.",
    "Foi ali que aprendi que um indicador só serve se o dado por trás dele estiver certo. Hoje levo esse cuidado para projetos práticos com Python, planilhas, painéis e IA, e sigo estudando Power BI e SQL.",
  ],
  metodo: [
    { titulo: "Confiro o dado primeiro", texto: "Tipos, valores ausentes, linhas repetidas e totais que batem com a origem." },
    { titulo: "Calculo o indicador certo", texto: "O que responde à pergunta do negócio, e não o contrário." },
    { titulo: "Entrego e explico", texto: "Relatório, painel ou ferramenta, deixando claro o que o dado não permite afirmar." },
  ],
};

export interface Marco {
  quando: string;
  titulo: string;
  texto: string;
  atual?: boolean;
}

export const trajetoria: Marco[] = [
  {
    quando: "Graduação",
    titulo: "Análise e Desenvolvimento de Sistemas",
    texto: "Universidade Estácio de Sá.",
  },
  {
    quando: "2022–2024",
    titulo: "Assistente administrativo · RealJF Soluções Financeiras",
    texto: "Conferência, validação e consolidação de dados, relatórios, indicadores operacionais e planilhas próprias de metas e projeções.",
  },
  {
    quando: "Freelance",
    titulo: "Workana",
    texto: "Criação de e-books e materiais; análise, revisão e correção de textos.",
  },
  {
    quando: "2025",
    titulo: "Pós-graduação em BI, Big Data e IA · Oracle Next Education",
    texto: "Universidade Focus (pós-graduação) e Alura (ONE: Data Science e IA).",
  },
  {
    quando: "2025–2026",
    titulo: "Projetos práticos",
    texto: "Análises, painéis, automações e apps com IA publicados no GitHub.",
  },
  {
    quando: "Agora",
    titulo: "Power BI e Análise de Dados · CECIERJ",
    texto: "Curso em andamento, com foco em dashboards e indicadores.",
    atual: true,
  },
];

export const formacao = [
  { titulo: "Pós-graduação em Business Intelligence, Big Data e Inteligência Artificial", onde: "Universidade Focus", quando: "2025" },
  { titulo: "Análise e Desenvolvimento de Sistemas", onde: "Universidade Estácio de Sá", quando: "" },
  { titulo: "Oracle Next Education (ONE): Data Science e IA", onde: "Alura", quando: "2025" },
  { titulo: "Power BI e Análise de Dados", onde: "CECIERJ", quando: "em andamento" },
];
