import "server-only";
import type Anthropic from "@anthropic-ai/sdk";
import type { ImageMediaType } from "@/lib/text-extract";
import { AI_EFFORT, AI_MODEL, AIError, REFUSAL_FALLBACK, getAnthropic } from "./client";
import { buildSystem } from "./prompts";

/** Transcreve um PDF escaneado ou foto de currículo para texto (visão do modelo). */
export async function transcribeWithAI(input: {
  mediaType: "application/pdf" | ImageMediaType;
  base64: string;
}): Promise<string> {
  const client = getAnthropic();

  const media: Anthropic.Beta.BetaContentBlockParam =
    input.mediaType === "application/pdf"
      ? { type: "document", source: { type: "base64", media_type: "application/pdf", data: input.base64 } }
      : { type: "image", source: { type: "base64", media_type: input.mediaType, data: input.base64 } };

  const stream = client.beta.messages.stream({
    model: AI_MODEL,
    max_tokens: 32000,
    betas: [...REFUSAL_FALLBACK.betas],
    fallbacks: REFUSAL_FALLBACK.fallbacks,
    thinking: { type: "adaptive" },
    output_config: { effort: AI_EFFORT.transcribe },
    system: buildSystem("transcribe"),
    messages: [
      {
        role: "user",
        content: [media, { type: "text", text: "Transcreva o currículo acima." }],
      },
    ],
  });

  const final = await stream.finalMessage();
  if (final.stop_reason === "refusal") throw new AIError("refusal", "refusal");
  const text = final.content
    .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text")
    .map((b) => b.text)
    .join("\n")
    .trim();
  if (!text) throw new AIError("empty transcription", "invalid_output");
  return text;
}
