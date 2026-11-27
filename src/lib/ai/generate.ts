import "server-only";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { GenerationEvent } from "@/lib/events";
import { AI_EFFORT, AI_MODEL, AIError, REFUSAL_FALLBACK, finalMessageOrNull, getAnthropic } from "./client";
import { logUsage } from "./diagnose";
import { buildGenerationContent, buildSystem, type CandidateMaterial } from "./prompts";
import { ResumeModelSchema, normalizeResume, type Diagnosis, type Resume } from "./schemas";

type Emit = (event: GenerationEvent) => void;

/**
 * Gera o currículo reconstruído, transmitindo o JSON parcial ao cliente para
 * que ele "veja" o currículo sendo escrito em tempo real.
 */
export async function generateWithAI(
  material: CandidateMaterial,
  diagnosis: Diagnosis,
  emit: Emit,
): Promise<Resume> {
  const client = getAnthropic();
  let text = "";
  let writing = false;
  let pending = "";
  let flushTimer: ReturnType<typeof setTimeout> | null = null;

  const flush = () => {
    flushTimer = null;
    if (!pending) return;
    emit({ type: "delta", text: pending });
    pending = "";
  };

  emit({ type: "stage", stage: "thinking" });

  const stream = client.beta.messages.stream({
    model: AI_MODEL,
    max_tokens: 64000,
    betas: [...REFUSAL_FALLBACK.betas],
    fallbacks: REFUSAL_FALLBACK.fallbacks,
    thinking: { type: "adaptive" },
    output_config: { effort: AI_EFFORT.generate, format: betaZodOutputFormat(ResumeModelSchema) },
    system: buildSystem("generate"),
    messages: [{ role: "user", content: buildGenerationContent(material, diagnosis) }],
  });

  stream.on("text", (delta) => {
    if (!writing) {
      writing = true;
      emit({ type: "stage", stage: "writing" });
    }
    text += delta;
    pending += delta;
    if (!flushTimer) flushTimer = setTimeout(flush, 60);
  });

  let final;
  try {
    final = await finalMessageOrNull(stream);
  } finally {
    if (flushTimer) clearTimeout(flushTimer);
    flush();
  }

  if (final?.stop_reason === "refusal") throw new AIError("refusal", "refusal");
  if (final?.stop_reason === "max_tokens") throw new AIError("truncated", "truncated");

  emit({ type: "stage", stage: "finishing" });

  let parsed = final?.parsed_output ?? null;
  if (!parsed) {
    try {
      const result = ResumeModelSchema.safeParse(JSON.parse(text));
      if (result.success) parsed = result.data;
    } catch {
      parsed = null;
    }
  }
  if (!parsed) throw new AIError("invalid resume output", "invalid_output");

  if (final) logUsage("generate", final.usage);
  return normalizeResume(parsed);
}
