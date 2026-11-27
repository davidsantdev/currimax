import "server-only";
import { aiMode, friendlyAIError } from "@/lib/ai/client";
import { demoResume, simulateStream } from "@/lib/ai/demo";
import { generateWithAI } from "@/lib/ai/generate";
import type { CandidateMaterial } from "@/lib/ai/prompts";
import { normalizeResume, type Resume } from "@/lib/ai/schemas";
import { claimGeneration, getAnalysis, releaseGeneration, saveResume } from "@/lib/db";
import type { GenerationEvent } from "@/lib/events";

type Emit = (event: GenerationEvent) => void;

export async function runGeneration(id: string, emit: Emit): Promise<void> {
  const record = await getAnalysis(id);
  if (!record) {
    emit({ type: "error", message: "Análise não encontrada.", retryable: false });
    return;
  }
  if (!record.paidAt) {
    emit({ type: "error", message: "O pagamento ainda não foi confirmado.", retryable: true });
    return;
  }
  if (record.status === "generated" && record.resume) {
    emit({ type: "done", resume: record.resume });
    return;
  }
  if (!record.diagnosis) {
    emit({ type: "error", message: "O diagnóstico desta análise não foi concluído.", retryable: false });
    return;
  }

  const mode = aiMode();
  if (mode === "unavailable") {
    emit({ type: "error", message: "A geração está temporariamente indisponível. Seu pagamento está salvo — tente novamente em instantes.", retryable: true });
    return;
  }

  const claimed = await claimGeneration(id);
  if (!claimed) {
    const fresh = await getAnalysis(id);
    if (fresh?.status === "generated" && fresh.resume) {
      emit({ type: "done", resume: fresh.resume });
      return;
    }
    emit({ type: "busy" });
    return;
  }

  const material: CandidateMaterial = {
    mode: record.mode,
    text: record.inputText,
    targetRole: record.targetRole,
    jobDescription: record.jobDescription,
    stats: record.stats,
  };

  try {
    let resume: Resume;
    if (mode === "demo") {
      emit({ type: "stage", stage: "thinking" });
      const model = demoResume(material, record.diagnosis, record.profile);
      let started = false;
      await simulateStream(
        JSON.stringify(model),
        (delta) => {
          if (!started) {
            started = true;
            emit({ type: "stage", stage: "writing" });
          }
          emit({ type: "delta", text: delta });
        },
        { thinkMs: 2200, writeMs: 7000 },
      );
      emit({ type: "stage", stage: "finishing" });
      resume = normalizeResume(model);
    } else {
      resume = await generateWithAI(material, record.diagnosis, emit);
    }
    await saveResume(id, resume);
    emit({ type: "done", resume });
  } catch (err) {
    console.error("[generation] falha:", err);
    await releaseGeneration(id, err instanceof Error ? err.message : String(err));
    const f = friendlyAIError(err);
    emit({ type: "error", message: `${f.message} Seu pagamento está garantido.`, retryable: true });
  }
}
