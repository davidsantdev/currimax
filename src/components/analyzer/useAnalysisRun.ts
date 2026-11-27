"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CategoryKey, Severity } from "@/lib/ai/meta";
import type { ResumeStats } from "@/lib/ai/schemas";
import { errorMessage, readNdjson } from "@/lib/client/ndjson";
import { saveRecent } from "@/lib/client/recent";
import type { AnalysisEvent } from "@/lib/events";
import type { AnalysisView } from "@/lib/view-types";

export interface ScanIssue {
  severity: Severity;
  category: CategoryKey;
  title: string;
  /** ms desde o início da análise */
  at: number;
}

export interface ScanState {
  status: "idle" | "running" | "done" | "error";
  id: string | null;
  demo: boolean;
  stats: ResumeStats | null;
  statsAt: number;
  preview: string[];
  sections: Array<{ name: string; at: number }>;
  issues: ScanIssue[];
  keywords: string[];
  keywordsAt: number;
  milestones: string[];
  notes: Array<{ text: string; at: number }>;
  error: { message: string; retryable: boolean } | null;
  result: { score: number; potential: number; quality: "ok" | "insuficiente" | "nao_e_curriculo" } | null;
  startedAt: number;
  endedAt: number;
}

const initialState: ScanState = {
  status: "idle",
  id: null,
  demo: false,
  stats: null,
  statsAt: 0,
  preview: [],
  sections: [],
  issues: [],
  keywords: [],
  keywordsAt: 0,
  milestones: [],
  notes: [],
  error: null,
  result: null,
  startedAt: 0,
  endedAt: 0,
};

async function pollUntilSettled(id: string, signal: AbortSignal): Promise<AnalysisView | null> {
  const deadline = Date.now() + 4 * 60 * 1000;
  while (Date.now() < deadline && !signal.aborted) {
    await new Promise((r) => setTimeout(r, 2500));
    try {
      const res = await fetch(`/api/analyses/${id}`, { cache: "no-store", signal });
      if (!res.ok) continue;
      const view = (await res.json()) as AnalysisView;
      if (view.status !== "analyzing") return view;
    } catch {
      if (signal.aborted) return null;
    }
  }
  return null;
}

export function useAnalysisRun() {
  const [state, setState] = useState<ScanState>(initialState);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setState(initialState);
  }, []);

  const start = useCallback(async (body: FormData | Record<string, unknown>, label: string) => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const startedAt = Date.now();
    const at = () => Date.now() - startedAt;
    setState({ ...initialState, status: "running", startedAt });

    let id: string | null = null;
    let settled = false;

    const fail = (message: string, retryable = true) => {
      settled = true;
      setState((s) => ({ ...s, status: "error", error: { message, retryable }, endedAt: at() }));
    };

    const finishFromView = (view: AnalysisView | null) => {
      if (view?.diagnosis && view.status !== "failed") {
        settled = true;
        setState((s) => ({
          ...s,
          status: "done",
          endedAt: at(),
          result: {
            score: view.diagnosis!.overall_score,
            potential: view.diagnosis!.potential_score,
            quality: view.diagnosis!.input_quality,
          },
        }));
      } else {
        fail("A análise não foi concluída. Tente novamente.");
      }
    };

    try {
      const isForm = body instanceof FormData;
      const res = await fetch("/api/analyses", {
        method: "POST",
        body: isForm ? body : JSON.stringify(body),
        headers: isForm ? undefined : { "Content-Type": "application/json" },
        signal: ctrl.signal,
      });
      if (!res.ok) {
        fail(await errorMessage(res), res.status === 429 || res.status >= 500);
        return;
      }

      await readNdjson<AnalysisEvent>(
        res,
        (event) => {
          switch (event.type) {
            case "created":
              id = event.id;
              saveRecent({ id: event.id, createdAt: Date.now(), label });
              setState((s) => ({ ...s, id: event.id, demo: event.demo }));
              break;
            case "stats":
              setState((s) => ({ ...s, stats: event.stats, statsAt: at(), preview: event.preview }));
              break;
            case "milestone":
              setState((s) => (s.milestones.includes(event.key) ? s : { ...s, milestones: [...s.milestones, event.key] }));
              break;
            case "section":
              setState((s) => ({ ...s, sections: [...s.sections, { name: event.name, at: at() }] }));
              break;
            case "issue":
              setState((s) => ({
                ...s,
                issues: [...s.issues, { severity: event.severity, category: event.category, title: event.title, at: at() }],
              }));
              break;
            case "keyword":
              setState((s) => ({ ...s, keywords: [...s.keywords, event.value], keywordsAt: s.keywordsAt || at() }));
              break;
            case "note":
              setState((s) => ({ ...s, notes: [...s.notes, { text: event.text, at: at() }] }));
              break;
            case "done":
              settled = true;
              setState((s) => ({
                ...s,
                status: "done",
                id: event.id,
                endedAt: at(),
                result: { score: event.score, potential: event.potential, quality: event.quality },
              }));
              break;
            case "error":
              fail(event.message, event.retryable);
              break;
            default:
              break;
          }
        },
        ctrl.signal,
      );

      if (!settled && !ctrl.signal.aborted) {
        if (id) finishFromView(await pollUntilSettled(id, ctrl.signal));
        else fail("A conexão foi interrompida. Tente novamente.");
      }
    } catch {
      if (ctrl.signal.aborted) return;
      if (id && !settled) finishFromView(await pollUntilSettled(id, ctrl.signal));
      else if (!settled) fail("Não foi possível conectar. Verifique sua internet e tente novamente.");
    }
  }, []);

  return { state, start, reset };
}
