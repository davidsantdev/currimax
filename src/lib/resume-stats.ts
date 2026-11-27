import type { ResumeStats } from "@/lib/ai/schemas";

/**
 * Heurísticas instantâneas (sem IA) sobre o texto do currículo.
 * Alimentam os contadores ao vivo da animação e servem de base no modo demonstração.
 */

const SECTION_PATTERNS: Array<[string, RegExp]> = [
  ["Resumo", /^(resumo( profissional)?|perfil( profissional)?|sobre( mim)?|summary|apresenta[çc][ãa]o)\b/i],
  ["Objetivo", /^objetivos?\b/i],
  ["Experiência", /^(experi[êe]ncias?( profissionais?)?|hist[óo]rico profissional|carreira|experience)\b/i],
  ["Formação", /^(forma[çc][ãa]o( acad[êe]mica)?|escolaridade|educa[çc][ãa]o|education)\b/i],
  ["Habilidades", /^(habilidades|compet[êe]ncias|conhecimentos|qualifica[çc][õo]es|skills)\b/i],
  ["Idiomas", /^(idiomas|l[íi]nguas|languages)\b/i],
  ["Cursos", /^(cursos|certifica[çc][õo]es|cursos e certifica[çc][õo]es|certificados|forma[çc][ãa]o complementar)\b/i],
  ["Projetos", /^(projetos|portf[óo]lio|projects)\b/i],
  ["Voluntariado", /^(voluntariado|trabalho volunt[áa]rio|a[çc][õo]es volunt[áa]rias)\b/i],
  ["Informações adicionais", /^(informa[çc][õo]es (adicionais|complementares)|outras informa[çc][õo]es|atividades extracurriculares)\b/i],
  ["Referências", /^refer[êe]ncias\b/i],
];

const CLICHES = [
  "proativo",
  "proativa",
  "dinâmico",
  "dinâmica",
  "focado em resultados",
  "focada em resultados",
  "trabalho em equipe",
  "facilidade de aprendizado",
  "facilidade em aprender",
  "comprometido",
  "comprometida",
  "responsável por",
  "perfil inovador",
  "sob pressão",
  "boa comunicação",
  "esforçado",
  "esforçada",
  "pontual",
  "busco uma oportunidade",
  "crescer profissionalmente",
  "auxiliava",
  "participava de",
];

const ACTION_VERBS = [
  "liderei", "coordenei", "gerenciei", "supervisionei", "orientei", "mentorei", "formei",
  "aumentei", "ampliei", "expandi", "acelerei", "dobrei", "escalei", "conquistei",
  "reduzi", "otimizei", "automatizei", "simplifiquei", "padronizei", "eliminei", "economizei",
  "criei", "desenvolvi", "implementei", "lancei", "estruturei", "projetei", "construí", "implantei",
  "negociei", "fechei", "prospectei", "converti", "renovei", "recuperei", "vendi",
  "analisei", "mapeei", "diagnostiquei", "identifiquei", "modelei", "auditei",
  "apresentei", "treinei", "capacitei", "articulei", "redigi", "mediei",
  "atendi", "resolvi", "fidelizei", "acompanhei", "solucionei", "entreguei", "conduzi", "planejei",
  "organizei", "executei", "elaborei", "integrei", "migrei", "reestruturei", "gerei", "alcancei", "superei",
];

const BULLET_RE = /^\s*([•\-*▪●◦–—►➤✓✔]|\d{1,2}[.)])\s+/;
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const PHONE_RE = /(\+?55\s?)?\(?\b\d{2}\)?\s?9?\d{4}[-.\s]?\d{4}\b/;
const METRIC_RE =
  /(R\$\s?\d[\d.,]*(\s?(mil|mi|milh[õo]es|bi|k))?|\b\d+[\d.,]*\s?(%|por cento|pp\b|mil\b|milh[õo]es|bi\b|mi\b|k\b|x\b|clientes|pessoas|colaboradores|vendas|projetos|horas|dias|semanas|meses|lojas|contas|leads|usu[áa]rios|pedidos|chamados|unidades|SKUs))/gi;

export function computeResumeStats(
  text: string,
  meta: { sourceType: ResumeStats["sourceType"]; machineReadable: boolean; pages: number | null },
): ResumeStats {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const words = (text.match(/[\p{L}\p{N}][\p{L}\p{N}'’.-]*/gu) ?? []).length;
  const lower = text.toLowerCase();

  const sections = new Set<string>();
  for (const line of lines) {
    if (line.length > 48) continue;
    const clean = line.replace(/[:\-–—|•]+$/g, "").trim();
    for (const [name, re] of SECTION_PATTERNS) {
      if (re.test(clean)) sections.add(name);
    }
  }

  const bullets = lines.filter((l) => BULLET_RE.test(l)).length;
  const metrics = (text.match(METRIC_RE) ?? []).length;

  let actionVerbs = 0;
  for (const line of lines) {
    const first = line.replace(BULLET_RE, "").split(/\s+/)[0]?.toLowerCase().replace(/[^\p{L}]/gu, "");
    if (first && ACTION_VERBS.includes(first)) actionVerbs++;
  }

  const flat = lower.replace(/\s+/g, " ");
  const cliches = CLICHES.filter((c) => flat.includes(c));

  const sensitiveData: string[] = [];
  if (/\b(estado civil|solteir[oa]|casad[oa]|divorciad[oa]|vi[úu]v[oa])\b/i.test(text)) sensitiveData.push("Estado civil");
  if (/\bCPF\b|\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/.test(text)) sensitiveData.push("CPF");
  if (/\bRG\b/.test(text)) sensitiveData.push("RG");
  if (/data de nascimento|nascid[oa] em|\bnascimento\b/i.test(text)) sensitiveData.push("Data de nascimento");
  if (/\b[1-9]\d\s+anos\b(?!\s+(de\s+)?(experi|atua|carreira|mercado|trabalho|em\b|na\b|no\b))/i.test(text.slice(0, 600)))
    sensitiveData.push("Idade");
  if (/\b(filhos?|filhas?)\b/i.test(text)) sensitiveData.push("Filhos");
  if (/\b(religi[ãa]o|cat[óo]lic[oa]|evang[ée]lic[oa])\b/i.test(text)) sensitiveData.push("Religião");
  if (/\b(rua|avenida|av\.)\s+[\p{L}]/iu.test(text) && /\bn[º°o]?\s?\d+|,\s?\d{1,5}\b/.test(text)) sensitiveData.push("Endereço completo");

  return {
    words,
    characters: text.length,
    lines: lines.length,
    bullets,
    metrics,
    actionVerbs,
    sections: [...sections],
    cliches,
    sensitiveData,
    hasEmail: EMAIL_RE.test(text),
    hasPhone: PHONE_RE.test(text),
    hasLinkedin: /linkedin\.com/i.test(text),
    pagesEstimate: meta.pages ?? Math.max(1, Math.ceil(words / 480)),
    machineReadable: meta.machineReadable,
    sourceType: meta.sourceType,
    pages: meta.pages,
  };
}

/** Primeiras linhas do texto, para o "holograma" do documento na animação. */
export function previewLines(text: string, max = 26): string[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .slice(0, max)
    .map((l) => (l.length > 64 ? `${l.slice(0, 61)}...` : l));
}
