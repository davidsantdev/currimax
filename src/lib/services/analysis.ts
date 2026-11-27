import "server-only";
import { aiMode, friendlyAIError } from "@/lib/ai/client";
import { demoDiagnosis, simulateStream } from "@/lib/ai/demo";
import { DiagnosisProgress, diagnoseWithAI } from "@/lib/ai/diagnose";
import { profileToText, type CandidateMaterial } from "@/lib/ai/prompts";
import { normalizeDiagnosis, type Diagnosis, type Profile, type ResumeStats } from "@/lib/ai/schemas";
import { transcribeWithAI } from "@/lib/ai/transcribe";
import { createAnalysis, markFailed, saveDiagnosis } from "@/lib/db";
import type { AnalysisEvent } from "@/lib/events";
import { newAnalysisId } from "@/lib/ids";
import { computeResumeStats, previewLines } from "@/lib/resume-stats";
import {
  ExtractError,
  MIN_TEXT_CHARS,
  extractFromFile,
  extractFromPastedText,
  normalizeText,
  type ExtractResult,
} from "@/lib/text-extract";

type Emit = (event: AnalysisEvent) => void;

export type AnalysisRequest =
  | {
      mode: "upload";
      file: File | null;
      text: string | null;
      targetRole: string | null;
      jobDescription: string | null;
    }
  | {
      mode: "create";
      profile: Profile;
      jobDescription: string | null;
    };

export async function runAnalysis(req: AnalysisRequest, emit: Emit): Promise<void> {
  const mode = aiMode();
  if (mode === "unavailable") {
    emit({ type: "error", message: "A análise está temporariamente indisponível. Tente novamente mais tarde.", retryable: true });
    return;
  }
  const demo = mode === "demo";
  emit({ type: "milestone", key: "reading" });

  /* 1. Leitura do material ------------------------------------------------ */
  let text: string;
  let stats: ResumeStats;
  let sourceName: string | null = null;
  let profile: Profile | null = null;

  if (req.mode === "upload") {
    let extracted: ExtractResult;
    try {
      extracted = req.file ? await extractFromFile(req.file) : extractFromPastedText(req.text ?? "");
    } catch (err) {
      if (err instanceof ExtractError) {
        emit({ type: "error", message: err.message, retryable: false });
        return;
      }
      throw err;
    }
    sourceName = req.file?.name?.slice(0, 120) ?? null;

    if (extracted.kind === "visual") {
      emit({ type: "note", text: "Arquivo sem camada de texto detectado — ativando leitura por visão computacional" });
      if (demo) {
        emit({
          type: "error",
          message: "No modo demonstração não é possível ler fotos ou PDFs escaneados. Envie um PDF com texto, um DOCX ou cole o texto.",
          retryable: false,
        });
        return;
      }
      try {
        text = normalizeText(await transcribeWithAI({ mediaType: extracted.mediaType, base64: extracted.base64 }));
      } catch (err) {
        const f = friendlyAIError(err);
        emit({ type: "error", message: f.message, retryable: f.retryable });
        return;
      }
      if (text.length < MIN_TEXT_CHARS) {
        emit({ type: "error", message: "Não encontramos texto suficiente neste arquivo. Tente uma imagem mais nítida ou cole o texto.", retryable: false });
        return;
      }
      stats = computeResumeStats(text, { sourceType: extracted.sourceType, machineReadable: false, pages: extracted.pages });
    } else {
      text = extracted.text;
      stats = computeResumeStats(text, { sourceType: extracted.sourceType, machineReadable: true, pages: extracted.pages });
    }
  } else {
    profile = req.profile;
    text = profileToText(profile);
    stats = computeResumeStats(text, { sourceType: "perfil", machineReadable: true, pages: null });
  }

  const targetRole = req.mode === "create" ? req.profile.targetRole : req.targetRole;
  const jobDescription = req.jobDescription;

  /* 2. Registro ------------------------------------------------------------ */
  const id = newAnalysisId();
  await createAnalysis({
    id,
    mode: req.mode,
    targetRole,
    jobDescription,
    sourceName,
    inputText: text,
    profile,
    stats,
    demo,
  });
  emit({ type: "created", id, demo });
  emit({ type: "stats", stats, preview: previewLines(text) });

  /* 3. Diagnóstico --------------------------------------------------------- */
  const material: CandidateMaterial = { mode: req.mode, text, targetRole, jobDescription, stats };
  try {
    let diagnosis: Diagnosis;
    if (demo) {
      const model = demoDiagnosis(material);
      const progress = new DiagnosisProgress(emit);
      let acc = "";
      await simulateStream(
        JSON.stringify(model),
        (delta) => {
          acc += delta;
          progress.update(acc);
        },
        { thinkMs: Number(process.env.DEMO_THINK_MS) || 2400, writeMs: 6500 },
      );
      progress.update(acc, true);
      diagnosis = normalizeDiagnosis(model);
    } else {
      diagnosis = await diagnoseWithAI(material, emit);
    }
    await saveDiagnosis(id, diagnosis);
    emit({
      type: "done",
      id,
      score: diagnosis.overall_score,
      potential: diagnosis.potential_score,
      quality: diagnosis.input_quality,
    });
  } catch (err) {
    console.error("[analysis] falha no diagnóstico:", err);
    const f = friendlyAIError(err);
    await markFailed(id, err instanceof Error ? err.message : String(err));
    emit({ type: "error", message: f.message, retryable: f.retryable });
  }
}
