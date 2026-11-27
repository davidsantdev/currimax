/**
 * Metadados compartilhados entre servidor e cliente (sem dependências pesadas).
 */

export const CATEGORY_KEYS = [
  "impacto",
  "palavras_chave",
  "ats",
  "clareza",
  "estrutura",
  "posicionamento",
] as const;

export type CategoryKey = (typeof CATEGORY_KEYS)[number];

export const CATEGORY_META: Record<
  CategoryKey,
  { label: string; short: string; weight: number; description: string }
> = {
  impacto: {
    label: "Impacto e resultados",
    short: "Impacto",
    weight: 0.25,
    description: "Conquistas mensuráveis, escopo e verbos de ação — o que prova que você entrega.",
  },
  palavras_chave: {
    label: "Palavras-chave da área",
    short: "Palavras-chave",
    weight: 0.2,
    description: "Os termos que recrutadores e sistemas buscam para a sua vaga-alvo.",
  },
  ats: {
    label: "Compatibilidade com ATS",
    short: "ATS",
    weight: 0.15,
    description: "Se os sistemas de triagem automática conseguem ler e classificar seu currículo.",
  },
  clareza: {
    label: "Clareza e escrita",
    short: "Clareza",
    weight: 0.15,
    description: "Frases diretas, sem clichês, sem erros — leitura rápida e convincente.",
  },
  estrutura: {
    label: "Estrutura e organização",
    short: "Estrutura",
    weight: 0.15,
    description: "Ordem, tamanho e hierarquia que guiam o olhar de quem contrata.",
  },
  posicionamento: {
    label: "Posicionamento profissional",
    short: "Posicionamento",
    weight: 0.1,
    description: "Título, resumo e narrativa que deixam claro por que você é a pessoa certa.",
  },
};

export const SEVERITIES = ["critico", "alto", "medio"] as const;
export type Severity = (typeof SEVERITIES)[number];

export const SEVERITY_META: Record<Severity, { label: string; rank: number }> = {
  critico: { label: "Crítico", rank: 0 },
  alto: { label: "Alto", rank: 1 },
  medio: { label: "Médio", rank: 2 },
};

export const SENIORITIES = [
  "primeiro_emprego",
  "estagio",
  "junior",
  "pleno",
  "senior",
  "especialista",
  "gestao",
  "transicao",
] as const;
export type Seniority = (typeof SENIORITIES)[number];

export const SENIORITY_LABEL: Record<Seniority, string> = {
  primeiro_emprego: "Primeiro emprego",
  estagio: "Estágio",
  junior: "Júnior",
  pleno: "Pleno",
  senior: "Sênior",
  especialista: "Especialista",
  gestao: "Gestão / Liderança",
  transicao: "Transição de carreira",
};

export const RESUME_SECTIONS = [
  "summary",
  "experience",
  "education",
  "skills",
  "languages",
  "certifications",
  "projects",
  "additional",
] as const;
export type ResumeSection = (typeof RESUME_SECTIONS)[number];

export const RESUME_SECTION_LABEL: Record<ResumeSection, string> = {
  summary: "Resumo Profissional",
  experience: "Experiência Profissional",
  education: "Formação Acadêmica",
  skills: "Habilidades",
  languages: "Idiomas",
  certifications: "Cursos e Certificações",
  projects: "Projetos",
  additional: "Informações Complementares",
};

export function scoreBand(score: number): { label: string; tone: "danger" | "warn" | "mid" | "good" | "great" } {
  if (score < 40) return { label: "Crítico", tone: "danger" };
  if (score < 60) return { label: "Fraco", tone: "warn" };
  if (score < 75) return { label: "Mediano", tone: "mid" };
  if (score < 90) return { label: "Bom", tone: "good" };
  return { label: "Excelente", tone: "great" };
}

/** Etapas exibidas na animação de análise. */
export const ANALYSIS_STAGES = [
  { key: "reading", title: "Lendo o documento", detail: "Extraindo texto e estrutura do arquivo" },
  { key: "structure", title: "Mapeando seções", detail: "Identificando experiências, formação e competências" },
  { key: "ats", title: "Teste de leitura ATS", detail: "Verificando se sistemas de triagem conseguem ler você" },
  { key: "impact", title: "Análise de impacto", detail: "Medindo resultados, escopo e verbos de ação" },
  { key: "research", title: "Cruzamento com os estudos", detail: "Comparando com o que quem contrata mais valoriza" },
  { key: "keywords", title: "Aderência à vaga", detail: "Avaliando palavras-chave da área-alvo" },
  { key: "score", title: "Score de contratação", detail: "Calculando sua nota em 6 dimensões" },
] as const;
export type AnalysisStageKey = (typeof ANALYSIS_STAGES)[number]["key"];
