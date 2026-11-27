import { z } from "zod";
import {
  CATEGORY_KEYS,
  CATEGORY_META,
  RESUME_SECTIONS,
  SENIORITIES,
  SEVERITIES,
  SEVERITY_META,
  type CategoryKey,
} from "./meta";

/*
 * Schemas enviados ao modelo (structured outputs).
 * Regras: todos os campos obrigatórios; campos opcionais usam `.nullable()`;
 * sem restrições numéricas/tamanho (normalizamos depois, no servidor).
 */

const CategoryScore = z.object({
  score: z.number().describe("Nota de 0 a 100 nesta dimensão, calibrada pela rubrica."),
  comment: z.string().describe("Uma frase objetiva sobre a situação desta dimensão."),
});

export const DiagnosisModelSchema = z.object({
  input_quality: z
    .enum(["ok", "insuficiente", "nao_e_curriculo"])
    .describe("'nao_e_curriculo' se o texto claramente não for um currículo/perfil profissional; 'insuficiente' se houver informação mínima demais para avaliar."),
  candidate_first_name: z.string().nullable().describe("Primeiro nome do candidato, se identificado."),
  detected_role: z.string().describe("Cargo/área-alvo (o informado pelo candidato ou o inferido)."),
  seniority: z.enum(SENIORITIES),
  sections_found: z.array(z.string()).describe("Seções que existem hoje no material, com nomes curtos."),
  issues: z
    .array(
      z.object({
        severity: z.enum(SEVERITIES),
        category: z.enum(CATEGORY_KEYS),
        title: z.string().describe("Problema em até 10 palavras, específico deste currículo."),
        detail: z.string().describe("1–2 frases: por que isso prejudica a contratação (efeito no recrutador ou no ATS)."),
        evidence: z.string().nullable().describe("Trecho curto (até 120 caracteres) do material que comprova o problema."),
      }),
    )
    .describe("De 5 a 12 problemas, do mais grave ao menos grave."),
  strengths: z.array(z.string()).describe("2 a 4 pontos fortes reais, curtos."),
  missing_keywords: z.array(z.string()).describe("4 a 10 palavras-chave relevantes para o cargo-alvo que faltam ou estão fracas — apenas competências que o candidato aparenta ter."),
  categories: z.object({
    impacto: CategoryScore,
    palavras_chave: CategoryScore,
    ats: CategoryScore,
    clareza: CategoryScore,
    estrutura: CategoryScore,
    posicionamento: CategoryScore,
  }),
  potential_score: z.number().describe("Score realista após a reconstrução, sem inventar fatos."),
  verdict: z.string().describe("Uma frase de impacto (até 20 palavras) resumindo o diagnóstico."),
  sample_rewrite: z
    .object({
      before: z.string().describe("Um trecho real e fraco do material (até 160 caracteres)."),
      after: z.string().describe("A versão reconstruída desse trecho, seguindo a metodologia."),
    })
    .nullable(),
});

export type DiagnosisModel = z.infer<typeof DiagnosisModelSchema>;

export type Diagnosis = DiagnosisModel & {
  overall_score: number;
  version: 1;
};

export const ResumeModelSchema = z.object({
  full_name: z.string(),
  headline: z.string().describe("Cargo-alvo | Especialidade • Especialidade • Especialidade"),
  contact: z.object({
    email: z.string().nullable(),
    phone: z.string().nullable(),
    location: z.string().nullable().describe("Cidade/UF"),
    linkedin: z.string().nullable(),
    website: z.string().nullable(),
  }),
  section_order: z
    .array(z.enum(RESUME_SECTIONS))
    .describe("Ordem das seções no currículo final; inclua apenas seções com conteúdo."),
  summary: z.string().describe("Resumo profissional de 3 a 5 linhas."),
  experience: z.array(
    z.object({
      role: z.string(),
      company: z.string(),
      location: z.string().nullable(),
      start: z.string().describe("mm/aaaa ou aaaa"),
      end: z.string().describe("mm/aaaa, aaaa ou 'Atual'"),
      bullets: z.array(z.string()),
    }),
  ),
  education: z.array(
    z.object({
      degree: z.string(),
      institution: z.string(),
      period: z.string().nullable(),
      details: z.string().nullable(),
    }),
  ),
  skills: z.array(z.object({ group: z.string(), items: z.array(z.string()) })),
  languages: z.array(z.object({ language: z.string(), level: z.string() })),
  certifications: z.array(
    z.object({ name: z.string(), issuer: z.string().nullable(), year: z.string().nullable() }),
  ),
  projects: z.array(
    z.object({ name: z.string(), description: z.string(), link: z.string().nullable() }),
  ),
  additional: z.array(z.string()),
  improvements: z
    .array(z.object({ title: z.string(), description: z.string() }))
    .describe("5 a 10 mudanças feitas e o porquê, ligadas aos problemas do diagnóstico."),
  fill_in: z
    .array(z.object({ placeholder: z.string(), hint: z.string() }))
    .describe("Cada marcador [ ] usado no currículo e como o candidato deve preenchê-lo."),
  linkedin: z.object({
    headline: z.string().describe("Título para o LinkedIn (até 220 caracteres)."),
    about: z.string().describe("Seção 'Sobre' do LinkedIn, 2 a 3 parágrafos curtos."),
  }),
  final_score: z.number().describe("Score estimado do currículo reconstruído."),
});

export type ResumeModel = z.infer<typeof ResumeModelSchema>;
export type Resume = ResumeModel;

export const FollowupsModelSchema = z.object({
  questions: z
    .array(
      z.object({
        question: z.string().describe("Pergunta direta, em segunda pessoa (você)."),
        why: z.string().describe("Por que essa resposta fortalece o currículo (1 frase)."),
        placeholder: z.string().describe("Exemplo curto de resposta."),
      }),
    )
    .describe("3 a 5 perguntas que extraem resultados, números e contexto que faltam."),
});

export type Followups = z.infer<typeof FollowupsModelSchema>;

/* ────────────────────────────────────────────────────────────
 * Entrada do assistente "Criar do zero" (validação do formulário)
 * ──────────────────────────────────────────────────────────── */

const shortText = (max: number) => z.string().trim().max(max).default("");

export const ProfileSchema = z.object({
  fullName: z.string().trim().min(2, "Informe seu nome").max(120),
  email: shortText(160),
  phone: shortText(40),
  city: shortText(80),
  linkedin: shortText(200),
  website: shortText(200),
  targetRole: z.string().trim().min(2, "Informe o cargo ou área desejada").max(120),
  seniority: z.enum(SENIORITIES).optional(),
  about: shortText(3000),
  experiences: z
    .array(
      z.object({
        role: shortText(120),
        company: shortText(120),
        start: shortText(20),
        end: shortText(20),
        current: z.boolean().default(false),
        description: shortText(4000),
      }),
    )
    .max(12)
    .default([]),
  education: z
    .array(
      z.object({
        course: shortText(160),
        institution: shortText(160),
        status: shortText(40),
        period: shortText(40),
      }),
    )
    .max(8)
    .default([]),
  skills: z.array(z.string().trim().max(60)).max(60).default([]),
  languages: z
    .array(z.object({ language: shortText(40), level: shortText(40) }))
    .max(10)
    .default([]),
  certifications: shortText(3000),
  extras: shortText(3000),
  followups: z
    .array(z.object({ question: shortText(400), answer: shortText(1500) }))
    .max(8)
    .default([]),
});

export type Profile = z.infer<typeof ProfileSchema>;

/* ────────────────────────────────────────────────────────────
 * Estatísticas locais (heurísticas instantâneas, sem IA)
 * ──────────────────────────────────────────────────────────── */

export interface ResumeStats {
  words: number;
  characters: number;
  lines: number;
  bullets: number;
  metrics: number;
  actionVerbs: number;
  sections: string[];
  cliches: string[];
  sensitiveData: string[];
  hasEmail: boolean;
  hasPhone: boolean;
  hasLinkedin: boolean;
  pagesEstimate: number;
  machineReadable: boolean;
  sourceType: "pdf" | "docx" | "texto" | "imagem" | "perfil";
  pages: number | null;
}

/* ────────────────────────────────────────────────────────────
 * Normalização (o modelo não recebe limites numéricos; aplicamos aqui)
 * ──────────────────────────────────────────────────────────── */

const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, Number.isFinite(n) ? n : min));

export function weightedScore(categories: DiagnosisModel["categories"]): number {
  let total = 0;
  for (const key of CATEGORY_KEYS) {
    total += clamp(categories[key].score, 0, 100) * CATEGORY_META[key].weight;
  }
  return Math.round(total);
}

export function normalizeDiagnosis(raw: DiagnosisModel): Diagnosis {
  const categories = { ...raw.categories };
  for (const key of CATEGORY_KEYS as readonly CategoryKey[]) {
    categories[key] = {
      score: Math.round(clamp(categories[key].score, 0, 100)),
      comment: categories[key].comment.trim(),
    };
  }
  const overall = weightedScore(categories);
  const potentialMin = Math.min(97, overall + 8);
  const potential = Math.round(clamp(raw.potential_score, potentialMin, 98));
  const issues = [...raw.issues]
    .filter((i) => i.title.trim())
    .sort((a, b) => SEVERITY_META[a.severity].rank - SEVERITY_META[b.severity].rank)
    .slice(0, 14)
    .map((i) => ({
      ...i,
      title: i.title.trim(),
      detail: i.detail.trim(),
      evidence: i.evidence?.trim() ? i.evidence.trim().slice(0, 220) : null,
    }));

  return {
    ...raw,
    categories,
    issues,
    strengths: raw.strengths.map((s) => s.trim()).filter(Boolean).slice(0, 6),
    missing_keywords: [...new Set(raw.missing_keywords.map((k) => k.trim()).filter(Boolean))].slice(0, 14),
    sections_found: raw.sections_found.map((s) => s.trim()).filter(Boolean).slice(0, 16),
    potential_score: potential,
    overall_score: overall,
    version: 1,
  };
}

export function normalizeResume(raw: ResumeModel): Resume {
  const clean = (s: string | null | undefined) => (s ?? "").replace(/\s+\n/g, "\n").trim();
  const nullable = (s: string | null | undefined) => {
    const v = clean(s);
    return v ? v : null;
  };
  const order = [...new Set(raw.section_order)].filter((s) => RESUME_SECTIONS.includes(s));
  return {
    ...raw,
    full_name: clean(raw.full_name),
    headline: clean(raw.headline),
    summary: clean(raw.summary),
    contact: {
      email: nullable(raw.contact.email),
      phone: nullable(raw.contact.phone),
      location: nullable(raw.contact.location),
      linkedin: nullable(raw.contact.linkedin),
      website: nullable(raw.contact.website),
    },
    section_order: order.length ? order : [...RESUME_SECTIONS],
    experience: raw.experience
      .filter((e) => clean(e.role) || clean(e.company))
      .map((e) => ({
        ...e,
        role: clean(e.role),
        company: clean(e.company),
        location: nullable(e.location),
        start: clean(e.start),
        end: clean(e.end),
        bullets: e.bullets.map(clean).filter(Boolean),
      })),
    education: raw.education
      .filter((e) => clean(e.degree) || clean(e.institution))
      .map((e) => ({ ...e, period: nullable(e.period), details: nullable(e.details) })),
    skills: raw.skills
      .map((g) => ({ group: clean(g.group), items: g.items.map(clean).filter(Boolean) }))
      .filter((g) => g.items.length),
    languages: raw.languages.filter((l) => clean(l.language)),
    certifications: raw.certifications.filter((c) => clean(c.name)),
    projects: raw.projects.filter((p) => clean(p.name)),
    additional: raw.additional.map(clean).filter(Boolean),
    final_score: Math.round(clamp(raw.final_score, 0, 99)),
  };
}

/** Validação do currículo editado pelo usuário (PUT). */
export const ResumeEditSchema = ResumeModelSchema;
