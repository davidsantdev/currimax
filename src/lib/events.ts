/**
 * Protocolo de eventos (NDJSON) entre servidor e cliente.
 * Arquivo compartilhado: apenas tipos e constantes, sem dependências.
 */
import type { CategoryKey, Severity } from "@/lib/ai/meta";
import type { Resume, ResumeStats } from "@/lib/ai/schemas";

export type AnalysisEvent =
  | { type: "created"; id: string; demo: boolean }
  | { type: "milestone"; key: "reading" | "structure" | "ats" | "impact" | "research" | "keywords" | "score" }
  | { type: "note"; text: string }
  | { type: "stats"; stats: ResumeStats; preview: string[] }
  | { type: "section"; name: string }
  | { type: "issue"; severity: Severity; category: CategoryKey; title: string }
  | { type: "keyword"; value: string }
  | { type: "done"; id: string; score: number; potential: number; quality: "ok" | "insuficiente" | "nao_e_curriculo" }
  | { type: "error"; message: string; retryable: boolean }
  | { type: "ping" };

export type GenerationEvent =
  | { type: "stage"; stage: "queued" | "thinking" | "writing" | "finishing" }
  | { type: "delta"; text: string }
  | { type: "done"; resume: Resume }
  | { type: "busy" }
  | { type: "error"; message: string; retryable: boolean }
  | { type: "ping" };

export type FollowupQuestion = { question: string; why: string; placeholder: string };
