"use client";

import { parse as parsePartial } from "partial-json";
import { useEffect, useMemo, useState } from "react";
import { BrainCircuit, PenLine, RotateCcw } from "lucide-react";
import type { ResumeSection } from "@/lib/ai/meta";
import { ResumePaper, type PartialResume } from "./ResumePaper";
import type { GenerationState } from "./useGeneration";

const KEY_ORDER = [
  "full_name",
  "headline",
  "contact",
  "section_order",
  "summary",
  "experience",
  "education",
  "skills",
  "languages",
  "certifications",
  "projects",
  "additional",
  "improvements",
  "fill_in",
  "linkedin",
  "final_score",
] as const;

function describe(key: string, partial: PartialResume): { label: string; section: ResumeSection | "header" | null } {
  switch (key) {
    case "full_name":
    case "headline":
    case "contact":
      return { label: "Montando o cabeçalho e o título profissional", section: "header" };
    case "section_order":
      return { label: "Definindo a ordem ideal das seções", section: null };
    case "summary":
      return { label: "Escrevendo seu resumo profissional", section: "summary" };
    case "experience":
      return { label: `Reescrevendo suas experiências (${partial.experience?.length ?? 1})`, section: "experience" };
    case "education":
      return { label: "Organizando sua formação", section: "education" };
    case "skills":
      return { label: "Priorizando competências e palavras-chave", section: "skills" };
    case "languages":
    case "certifications":
    case "projects":
    case "additional":
      return { label: "Finalizando seções complementares", section: key as ResumeSection };
    case "improvements":
      return { label: "Gerando o relatório de melhorias", section: null };
    case "fill_in":
      return { label: "Marcando os campos para você completar", section: null };
    case "linkedin":
      return { label: "Escrevendo textos para o seu LinkedIn", section: null };
    default:
      return { label: "Calculando o novo score", section: null };
  }
}

const planning = [
  "Revisando cada problema apontado no diagnóstico",
  "Selecionando as palavras-chave da sua área",
  "Transformando tarefas em conquistas mensuráveis",
  "Definindo a estrutura ideal para ATS e recrutadores",
  "Aplicando os critérios da metodologia",
];

export function GenerationStage({ state, onRetry }: { state: GenerationState; onRetry: () => void }) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 2200);
    return () => window.clearInterval(id);
  }, []);

  const partial = useMemo<PartialResume>(() => {
    if (!state.text) return {};
    try {
      const parsed = parsePartial(state.text);
      return parsed && typeof parsed === "object" ? (parsed as PartialResume) : {};
    } catch {
      return {};
    }
  }, [state.text]);

  const keys = Object.keys(partial);
  const lastKey = keys[keys.length - 1] ?? "full_name";
  const { label, section } = describe(lastKey, partial);
  const writing = state.stage === "writing" && state.text.length > 0;
  const progress = writing ? Math.max(8, ((KEY_ORDER.indexOf(lastKey as (typeof KEY_ORDER)[number]) + 1) / KEY_ORDER.length) * 100) : 4;

  if (state.status === "error") {
    return (
      <div className="glass-strong mx-auto max-w-xl rounded-3xl p-8 text-center">
        <p className="font-display text-xl font-semibold text-white">A geração não terminou</p>
        <p className="mt-2 text-sm text-slate-400">{state.error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-b from-prime-400 to-prime-600 px-6 text-sm font-semibold text-white"
        >
          <RotateCcw className="size-4" /> Tentar novamente
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="glass-strong border-gradient relative overflow-hidden rounded-3xl p-5 md:p-6">
        <div aria-hidden className="pointer-events-none absolute -left-20 -top-24 size-64 rounded-full bg-prime-500/25 blur-[80px]" />
        <div className="relative flex items-center gap-4">
          <span className="relative inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-prime-500/40 to-neon-400/20 ring-1 ring-white/10">
            {writing ? <PenLine className="size-5 text-white" /> : <BrainCircuit className="size-5 text-white" />}
            <span className="absolute inset-0 animate-ping rounded-2xl ring-1 ring-neon-300/40" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{writing ? "Reconstruindo ao vivo" : "Planejando a reconstrução"}</p>
            <p className="mt-0.5 truncate font-display text-lg font-semibold text-white" aria-live="polite">
              {writing ? label : planning[tick % planning.length]}
              <span className="ml-1 inline-block h-4 w-1.5 animate-blink bg-neon-300 align-middle" />
            </p>
          </div>
        </div>
        <div className="relative mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div
            className={`h-full rounded-full bg-gradient-to-r from-prime-400 to-neon-400 shadow-[0_0_12px_rgb(34_225_255/0.7)] transition-all duration-700 ${writing ? "" : "animate-pulse"}`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {writing && partial.full_name ? (
        <ResumePaper resume={partial} activeSection={section} />
      ) : (
        <div className="mx-auto w-full max-w-[52rem] rounded-[6px] bg-white/95 px-10 py-12 shadow-[0_40px_120px_-30px_rgb(0_0_0/0.85)]">
          <div className="h-6 w-1/2 animate-pulse rounded bg-slate-200" />
          <div className="mt-3 h-3 w-2/3 animate-pulse rounded bg-indigo-100" />
          <div className="mt-2 h-2.5 w-1/2 animate-pulse rounded bg-slate-100" />
          {[0, 1, 2].map((block) => (
            <div key={block} className="mt-8">
              <div className="h-2.5 w-40 animate-pulse rounded bg-indigo-100" />
              <div className="mt-3 space-y-2">
                {[88, 95, 72, 84].map((w, i) => (
                  <div key={i} className="h-2 animate-pulse rounded bg-slate-100" style={{ width: `${w - block * 6}%`, animationDelay: `${i * 120}ms` }} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
