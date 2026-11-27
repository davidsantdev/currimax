"use client";

import { useCallback, useRef, useState } from "react";
import type { Resume } from "@/lib/ai/schemas";
import { errorMessage, readNdjson } from "@/lib/client/ndjson";
import type { GenerationEvent } from "@/lib/events";
import type { AnalysisView } from "@/lib/view-types";

export interface GenerationState {
  status: "idle" | "running" | "done" | "error";
  stage: "queued" | "thinking" | "writing" | "finishing";
  text: string;
  resume: Resume | null;
  error: string | null;
  startedAt: number;
}

const initial: GenerationState = { status: "idle", stage: "queued", text: "", resume: null, error: null, startedAt: 0 };

async function pollForResume(id: string, signal: AbortSignal): Promise<Resume | null> {
  const deadline = Date.now() + 6 * 60 * 1000;
  while (Date.now() < deadline && !signal.aborted) {
    await new Promise((r) => setTimeout(r, 3000));
    try {
      const res = await fetch(`/api/analyses/${id}`, { cache: "no-store", signal });
      if (!res.ok) continue;
      const view = (await res.json()) as AnalysisView;
      if (view.resume) return view.resume;
      if (view.status === "paid") return null; // geração caiu: permitir tentar de novo
    } catch {
      if (signal.aborted) return null;
    }
  }
  return null;
}

export function useGeneration(id: string) {
  const [state, setState] = useState<GenerationState>(initial);
  const abortRef = useRef<AbortController | null>(null);

  // Obs.: não abortamos no unmount de propósito — no StrictMode (dev) o efeito
  // remonta, e a geração em andamento deve continuar transmitindo.
  const start = useCallback(async () => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setState({ ...initial, status: "running", startedAt: Date.now() });
    let settled = false;

    const fallbackPoll = async () => {
      const resume = await pollForResume(id, ctrl.signal);
      if (ctrl.signal.aborted) return;
      if (resume) setState((s) => ({ ...s, status: "done", resume }));
      else setState((s) => ({ ...s, status: "error", error: "A geração foi interrompida. Toque em “tentar novamente” — seu pagamento está garantido." }));
    };

    try {
      const res = await fetch(`/api/analyses/${id}/generate`, { method: "POST", signal: ctrl.signal });
      if (!res.ok) {
        const message = await errorMessage(res);
        setState((s) => ({ ...s, status: "error", error: message }));
        return;
      }
      await readNdjson<GenerationEvent>(
        res,
        (event) => {
          switch (event.type) {
            case "stage":
              setState((s) => ({ ...s, stage: event.stage }));
              break;
            case "delta":
              setState((s) => ({ ...s, text: s.text + event.text, stage: "writing" }));
              break;
            case "done":
              settled = true;
              setState((s) => ({ ...s, status: "done", resume: event.resume, stage: "finishing" }));
              break;
            case "busy":
              settled = true;
              void fallbackPoll();
              break;
            case "error":
              settled = true;
              setState((s) => ({ ...s, status: "error", error: event.message }));
              break;
            default:
              break;
          }
        },
        ctrl.signal,
      );
      if (!settled && !ctrl.signal.aborted) await fallbackPoll();
    } catch {
      if (!ctrl.signal.aborted && !settled) await fallbackPoll();
    }
  }, [id]);

  return { state, start };
}
