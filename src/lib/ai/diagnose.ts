import "server-only";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { parse as parsePartial } from "partial-json";
import type { AnalysisEvent } from "@/lib/events";
import { CATEGORY_KEYS, SEVERITIES, type CategoryKey, type Severity } from "./meta";
import { AI_EFFORT, AI_MODEL, AIError, REFUSAL_FALLBACK, finalMessageOrNull, getAnthropic } from "./client";
import { buildCandidateContent, buildSystem, type CandidateMaterial } from "./prompts";
import { DiagnosisModelSchema, normalizeDiagnosis, type Diagnosis } from "./schemas";

type Emit = (event: AnalysisEvent) => void;

/**
 * Lê o JSON parcial que a IA vai escrevendo e transforma em eventos ao vivo
 * (seções encontradas, problemas detectados, palavras-chave) para a animação.
 */
export class DiagnosisProgress {
  private sections = 0;
  private issues = 0;
  private keywords = 0;
  private milestones = new Set<string>();
  private lastParse = 0;
  private lastLength = 0;

  constructor(private emit: Emit) {}

  private milestone(key: Extract<AnalysisEvent, { type: "milestone" }>["key"]) {
    if (this.milestones.has(key)) return;
    this.milestones.add(key);
    this.emit({ type: "milestone", key });
  }

  update(text: string, force = false) {
    const now = Date.now();
    if (!force && now - this.lastParse < 140 && text.length - this.lastLength < 240) return;
    this.lastParse = now;
    this.lastLength = text.length;

    let obj: Record<string, unknown>;
    try {
      const parsed = parsePartial(text);
      if (!parsed || typeof parsed !== "object") return;
      obj = parsed as Record<string, unknown>;
    } catch {
      return;
    }

    const sections = Array.isArray(obj.sections_found) ? (obj.sections_found as unknown[]) : [];
    const issuesStarted = "issues" in obj || force;
    const sectionLimit = issuesStarted ? sections.length : Math.max(0, sections.length - 1);
    if (sections.length) this.milestone("structure");
    for (; this.sections < sectionLimit; this.sections++) {
      const name = sections[this.sections];
      if (typeof name === "string" && name.trim()) this.emit({ type: "section", name: name.trim().slice(0, 60) });
    }

    const issues = Array.isArray(obj.issues) ? (obj.issues as Array<Record<string, unknown>>) : [];
    if (issues.length) this.milestone("ats");
    if (issues.length >= 3) this.milestone("impact");
    const issuesClosed = "strengths" in obj || force;
    const issueLimit = issuesClosed ? issues.length : Math.max(0, issues.length - 1);
    for (; this.issues < issueLimit; this.issues++) {
      const issue = issues[this.issues];
      const severity = issue?.severity as Severity;
      const category = issue?.category as CategoryKey;
      const title = typeof issue?.title === "string" ? issue.title.trim() : "";
      if (title && SEVERITIES.includes(severity) && CATEGORY_KEYS.includes(category)) {
        this.emit({ type: "issue", severity, category, title: title.slice(0, 120) });
      }
    }
    if (issuesClosed && issues.length) this.milestone("research");

    const keywords = Array.isArray(obj.missing_keywords) ? (obj.missing_keywords as unknown[]) : [];
    const keywordsClosed = "categories" in obj || force;
    const keywordLimit = keywordsClosed ? keywords.length : Math.max(0, keywords.length - 1);
    if (keywords.length) this.milestone("keywords");
    for (; this.keywords < keywordLimit; this.keywords++) {
      const value = keywords[this.keywords];
      if (typeof value === "string" && value.trim()) this.emit({ type: "keyword", value: value.trim().slice(0, 50) });
    }

    if ("categories" in obj) this.milestone("score");
  }
}

export async function diagnoseWithAI(material: CandidateMaterial, emit: Emit): Promise<Diagnosis> {
  const client = getAnthropic();
  const progress = new DiagnosisProgress(emit);
  let text = "";

  const stream = client.beta.messages.stream({
    model: AI_MODEL,
    max_tokens: 32000,
    betas: [...REFUSAL_FALLBACK.betas],
    fallbacks: REFUSAL_FALLBACK.fallbacks,
    thinking: { type: "adaptive" },
    output_config: { effort: AI_EFFORT.diagnose, format: betaZodOutputFormat(DiagnosisModelSchema) },
    system: buildSystem("diagnose"),
    messages: [{ role: "user", content: buildCandidateContent(material) }],
  });

  stream.on("text", (delta) => {
    text += delta;
    progress.update(text);
  });

  const final = await finalMessageOrNull(stream);
  if (final?.stop_reason === "refusal") throw new AIError("refusal", "refusal");
  if (final?.stop_reason === "max_tokens") throw new AIError("truncated", "truncated");

  progress.update(text, true);

  let parsed = final?.parsed_output ?? null;
  if (!parsed) {
    try {
      const result = DiagnosisModelSchema.safeParse(JSON.parse(text));
      if (result.success) parsed = result.data;
    } catch {
      parsed = null;
    }
  }
  if (!parsed) throw new AIError("invalid diagnosis output", "invalid_output");

  if (final) logUsage("diagnose", final.usage);
  return normalizeDiagnosis(parsed);
}

export function logUsage(task: string, usage: unknown) {
  if (process.env.NODE_ENV === "production" && process.env.AI_LOG_USAGE !== "true") return;
  const u = usage as {
    input_tokens?: number;
    output_tokens?: number;
    cache_read_input_tokens?: number | null;
    cache_creation_input_tokens?: number | null;
  };
  console.info(
    `[ai:${task}] in=${u.input_tokens ?? 0} out=${u.output_tokens ?? 0} cache_read=${u.cache_read_input_tokens ?? 0} cache_write=${u.cache_creation_input_tokens ?? 0}`,
  );
}
