import "server-only";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { FollowupQuestion } from "@/lib/events";
import { AI_EFFORT, AI_MODEL, AIError, REFUSAL_FALLBACK, finalMessageOrNull, getAnthropic } from "./client";
import { buildCandidateContent, buildSystem } from "./prompts";
import { FollowupsModelSchema } from "./schemas";

export async function followupsWithAI(input: {
  profileText: string;
  targetRole: string;
  jobDescription: string | null;
}): Promise<FollowupQuestion[]> {
  const client = getAnthropic();
  const stream = client.beta.messages.stream({
    model: AI_MODEL,
    max_tokens: 16000,
    betas: [...REFUSAL_FALLBACK.betas],
    fallbacks: REFUSAL_FALLBACK.fallbacks,
    thinking: { type: "adaptive" },
    output_config: { effort: AI_EFFORT.followups, format: betaZodOutputFormat(FollowupsModelSchema) },
    system: buildSystem("followups"),
    messages: [
      {
        role: "user",
        content: buildCandidateContent({
          mode: "create",
          text: input.profileText,
          targetRole: input.targetRole,
          jobDescription: input.jobDescription,
          stats: null,
        }),
      },
    ],
  });

  const final = await finalMessageOrNull(stream);
  if (final?.stop_reason === "refusal") throw new AIError("refusal", "refusal");
  const parsed = final?.parsed_output;
  if (!parsed) throw new AIError("invalid followups output", "invalid_output");
  return parsed.questions
    .filter((q) => q.question.trim())
    .slice(0, 5)
    .map((q) => ({ question: q.question.trim(), why: q.why.trim(), placeholder: q.placeholder.trim() }));
}
