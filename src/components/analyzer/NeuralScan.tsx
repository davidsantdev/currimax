"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Check, RotateCcw, TriangleAlert, X } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { ANALYSIS_STAGES, CATEGORY_KEYS, CATEGORY_META, SEVERITY_META, type Severity } from "@/lib/ai/meta";
import { DocHologram } from "./DocHologram";
import { NeuralField } from "./NeuralField";
import { ScanCore } from "./ScanCore";
import type { ScanState } from "./useAnalysisRun";

const STAGE_COUNT = ANALYSIS_STAGES.length;
const STAGE_MIN_MS = 2300;
const STAGE_EXPECTED_MS = 5200;

type Tone = "info" | "ok" | "warn" | "crit" | "stage";
interface LogEntry {
  at: number;
  tone: Tone;
  text: string;
}

const toneClass: Record<Tone, string> = {
  info: "text-slate-400",
  ok: "text-aqua-300",
  warn: "text-amber-200",
  crit: "text-red-300",
  stage: "text-prime-200 font-semibold",
};

function fmt(ms: number) {
  const s = Math.max(0, ms) / 1000;
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, "0")}:${(s % 60).toFixed(1).padStart(4, "0")}`;
}

function sourceLabel(state: ScanState) {
  const s = state.stats;
  if (!s) return "documento";
  const map = { pdf: "PDF", docx: "DOCX", texto: "texto", imagem: "imagem", perfil: "perfil" } as const;
  return `${map[s.sourceType]}${s.pages ? ` (${s.pages} pág.)` : ""}`;
}

export function NeuralScan({
  state,
  mode,
  criteria,
  researchers,
  fileLabel,
  onRetry,
  onClose,
}: {
  state: ScanState;
  mode: "upload" | "create";
  criteria: number;
  researchers: number;
  fileLabel: string;
  onRetry: () => void;
  onClose: () => void;
}) {
  const router = useRouter();
  const [clock, setClock] = useState(() => Date.now());
  const [stage, setStage] = useState<{ index: number; startedAt: number; history: number[] }>(() => ({
    index: 0,
    startedAt: Date.now(),
    history: [0],
  }));

  const done = state.status === "done";
  const failed = state.status === "error";
  const gate = done
    ? STAGE_COUNT
    : state.milestones.includes("score")
      ? 6
      : state.milestones.includes("keywords")
        ? 5
        : state.stats
          ? 4
          : 0;

  // Relógio + avanço das etapas (com tempo mínimo por etapa, limitado pelos marcos reais do servidor)
  useEffect(() => {
    if (failed) return;
    const id = window.setInterval(() => {
      const now = Date.now();
      setClock(now);
      setStage((prev) => {
        if (prev.index >= gate) return prev;
        const dwell = done ? 380 : STAGE_MIN_MS;
        if (now - prev.startedAt < dwell) return prev;
        const elapsedFromStart = state.startedAt ? now - state.startedAt : 0;
        return { index: prev.index + 1, startedAt: now, history: [...prev.history, elapsedFromStart] };
      });
    }, 110);
    return () => window.clearInterval(id);
  }, [gate, done, failed, state.startedAt]);

  const complete = done && stage.index >= STAGE_COUNT;

  // Ao concluir: pausa dramática e abre o diagnóstico
  useEffect(() => {
    if (!complete || !state.id) return;
    router.prefetch(`/resultado/${state.id}`);
    const t = window.setTimeout(() => router.push(`/resultado/${state.id}`), 1600);
    return () => window.clearTimeout(t);
  }, [complete, state.id, router]);

  const inStage = clock - stage.startedAt;
  const intra = 1 - Math.exp(-inStage / STAGE_EXPECTED_MS);
  const cap = stage.index >= gate ? 0.88 : 1;
  // Esperando a IA (raciocínio profundo): mostra as atividades reais da análise em rotação.
  const waitingAI = !done && !failed && stage.index >= 2 && stage.index >= gate && inStage > 3000;
  const activities = [
    ...CATEGORY_KEYS.map((k) => `Aplicando os critérios de ${CATEGORY_META[k].label.toLowerCase()}`),
    "Comparando com o que quem contrata mais valoriza",
    "Cruzando seu material com a base de estudos",
  ];
  const activity = activities[Math.floor((inStage - 3000) / 2600) % activities.length]!;
  const percent = complete ? 100 : ((stage.index + Math.min(intra, cap)) / STAGE_COUNT) * 100;
  const elapsed = (state.endedAt && (done || failed) ? state.startedAt + state.endedAt : clock) - state.startedAt;

  const activeStage = ANALYSIS_STAGES[Math.min(stage.index, STAGE_COUNT - 1)]!;
  const stageTitle = (key: string, fallback: string) => {
    if (mode === "create" && key === "reading") return "Lendo suas respostas";
    if (mode === "create" && key === "structure") return "Organizando sua trajetória";
    if (mode === "create" && key === "ats") return "Simulando a triagem";
    return fallback;
  };
  const stageDetail = (key: string, fallback: string) => {
    if (mode === "create" && key === "reading") return "Interpretando tudo o que você contou";
    if (mode === "create" && key === "structure") return "Separando experiências, formação e competências";
    if (mode === "create" && key === "ats") return "Avaliando como o seu perfil seria lido por sistemas ATS";
    return fallback;
  };

  const log = useMemo<LogEntry[]>(() => {
    const entries: LogEntry[] = [
      { at: 0, tone: "info", text: "Iniciando motor de análise · metodologia Currículo Prime" },
      { at: 1, tone: "info", text: mode === "create" ? "Recebendo respostas do formulário" : `Recebendo ${fileLabel}` },
    ];
    for (const note of state.notes) entries.push({ at: note.at, tone: "warn", text: note.text });
    const s = state.stats;
    if (s) {
      const t = state.statsAt;
      entries.push({
        at: t,
        tone: "ok",
        text: `Material lido: ${sourceLabel(state)} · ${s.words} palavras · ${s.lines} linhas`,
      });
      entries.push({
        at: t + 1,
        tone: s.sections.length ? "info" : "warn",
        text: s.sections.length ? `Seções detectadas: ${s.sections.join(", ")}` : "Nenhuma seção padrão detectada",
      });
      if (mode === "upload") {
        entries.push({
          at: t + 2,
          tone: "info",
          text: `Bullets: ${s.bullets} · Resultados numéricos: ${s.metrics} · Verbos de ação: ${s.actionVerbs}`,
        });
        if (!s.machineReadable)
          entries.push({ at: t + 3, tone: "crit", text: "Arquivo sem camada de texto — sistemas ATS não conseguem lê-lo" });
      }
      if (s.sensitiveData.length)
        entries.push({ at: t + 4, tone: "warn", text: `Dados sensíveis encontrados: ${s.sensitiveData.join(", ")}` });
      if (s.cliches.length)
        entries.push({ at: t + 5, tone: "warn", text: `Clichês detectados: ${s.cliches.slice(0, 4).join(", ")}` });
    }
    stage.history.forEach((at, i) => {
      if (i === 0 || i >= STAGE_COUNT) return;
      const st = ANALYSIS_STAGES[i]!;
      entries.push({ at, tone: "stage", text: `› ${stageTitle(st.key, st.title)}` });
      if (st.key === "research") {
        entries.push({
          at: at + 1,
          tone: "info",
          text: `Base de estudos carregada: ${criteria} critérios · 6 dimensões · ${researchers} pesquisadores`,
        });
      }
    });
    state.issues.forEach((issue) => {
      entries.push({
        at: issue.at,
        tone: issue.severity === "critico" ? "crit" : "warn",
        text: `✖ Ponto ${SEVERITY_META[issue.severity].label.toLowerCase()} detectado · ${CATEGORY_META[issue.category].label}`,
      });
    });
    if (state.keywords.length) {
      entries.push({
        at: state.keywordsAt,
        tone: "info",
        text: `Lacunas de palavras-chave mapeadas: ${state.keywords.length}`,
      });
    }
    if (waitingAI) {
      const lastStageAt = stage.history[stage.history.length - 1] ?? 0;
      entries.push({ at: lastStageAt + 3000, tone: "info", text: "IA em raciocínio profundo sobre o seu material…" });
    }
    if (done) {
      const lastStageAt = stage.history[stage.history.length - 1] ?? 0;
      entries.push({
        at: Math.max(state.endedAt, lastStageAt) + 2,
        tone: "ok",
        text: `✔ Score calculado em 6 dimensões · concluído em ${fmt(state.endedAt)}`,
      });
    }
    if (failed && state.error) entries.push({ at: state.endedAt || 999999, tone: "crit", text: `✖ ${state.error.message}` });
    return entries.sort((a, b) => a.at - b.at).slice(-36);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, stage.history, criteria, researchers, fileLabel, mode, waitingAI]);

  const markers = useMemo(() => {
    const map = new Map<number, Severity>();
    const n = state.preview.length || 22;
    state.issues.forEach((issue, k) => map.set((k * 7 + 3) % n, issue.severity));
    return map;
  }, [state.issues, state.preview.length]);

  const highlights = useMemo(() => {
    const set = new Set<number>();
    const names = [...(state.stats?.sections ?? []), ...state.sections.map((s) => s.name)].map((s) => s.toLowerCase());
    state.preview.forEach((line, i) => {
      const l = line.toLowerCase();
      if (l.length < 48 && names.some((n) => l.startsWith(n.slice(0, 6)))) set.add(i);
    });
    return set;
  }, [state.preview, state.sections, state.stats]);

  const counters = [
    { label: "Palavras lidas", value: state.stats?.words ?? 0 },
    { label: "Critérios avaliados", value: Math.round((criteria * percent) / 100) },
    { label: "Pontos de melhoria", value: state.issues.length },
    { label: "Palavras-chave mapeadas", value: state.keywords.length },
  ];

  const header = mode === "create" ? "perfil · criar do zero" : fileLabel;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Análise do currículo em andamento"
      className="fixed inset-0 z-[80] flex flex-col overflow-y-auto bg-ink-950 text-slate-200"
    >
      {/* fundo */}
      <div aria-hidden className="pointer-events-none fixed inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgb(99_102_241/0.22),transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgb(34_225_255/0.12),transparent_55%)]" />
        <NeuralField intensity={complete ? 2 : 1} />
        <div className="absolute inset-x-0 bottom-0 h-[38vh] [perspective:600px]">
          <div className="absolute inset-x-[-50%] bottom-0 h-[200%] origin-bottom bg-grid opacity-40 [transform:rotateX(68deg)] [mask-image:linear-gradient(to_top,#000,transparent_70%)]" />
        </div>
      </div>

      {/* topo */}
      <div className="relative z-10 flex items-center justify-between px-5 py-4 md:px-8">
        <div className="flex items-center gap-3">
          <LogoMark className="size-7" />
          <div className="leading-tight">
            <p className="text-sm font-semibold text-white">Análise neural em andamento</p>
            <p className="font-mono text-[11px] text-slate-500">
              {state.demo ? "MODO DEMONSTRAÇÃO · " : ""}
              {fmt(elapsed)}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex size-10 items-center justify-center rounded-full text-slate-400 hover:bg-white/[0.06] hover:text-white"
          aria-label="Fechar"
        >
          <X className="size-5" />
        </button>
      </div>

      {/* palco */}
      <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 items-center gap-8 px-5 pb-6 md:px-8 lg:grid-cols-[auto_1fr_auto]">
        <div className="hidden lg:block">
          <DocHologram lines={state.preview} header={header} markers={markers} highlights={highlights} scanning={!complete && !failed} />
        </div>

        <div className="flex flex-col items-center">
          {failed ? (
            <div className="glass-strong flex max-w-md flex-col items-center rounded-3xl p-8 text-center">
              <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-danger-400/15 ring-1 ring-danger-400/40">
                <TriangleAlert className="size-7 text-red-300" />
              </span>
              <p className="mt-5 font-display text-xl font-semibold text-white">Não foi possível concluir</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{state.error?.message}</p>
              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-b from-prime-400 to-prime-600 px-6 text-sm font-medium text-white"
                >
                  <RotateCcw className="size-4" /> Tentar novamente
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-11 items-center rounded-full border border-white/15 px-6 text-sm text-white hover:bg-white/[0.06]"
                >
                  Voltar
                </button>
              </div>
            </div>
          ) : (
            <div className="relative">
              {complete ? (
                <span aria-hidden className="absolute inset-0 m-auto size-40 animate-flash rounded-full bg-emerald-300/40 blur-2xl" />
              ) : null}
              <ScanCore
                percent={percent}
                complete={complete}
                title={complete ? "Análise concluída" : stageTitle(activeStage.key, activeStage.title)}
                detail={complete ? "Abrindo seu diagnóstico…" : waitingAI ? activity : stageDetail(activeStage.key, activeStage.detail)}
              />
            </div>
          )}
        </div>

        {/* terminal */}
        <div className="glass relative h-64 w-full overflow-hidden rounded-2xl lg:h-[26rem] lg:w-[23rem]">
          <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-2.5">
            <span className="size-2 rounded-full bg-aqua-400 shadow-[0_0_8px_#2de2c8]" />
            <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">registro da análise</span>
          </div>
          <div className="flex h-[calc(100%-2.5rem)] flex-col justify-end gap-1.5 overflow-hidden px-4 py-3 [mask-image:linear-gradient(to_bottom,transparent,#000_22%)]">
            {log.map((entry, i) => (
              <p
                key={`${entry.at}-${entry.text}`}
                className={`font-mono text-[11.5px] leading-snug ${toneClass[entry.tone]} ${i === log.length - 1 ? "animate-type" : ""}`}
              >
                <span className="mr-2 text-slate-600">[{fmt(entry.at)}]</span>
                {entry.text}
                {i === log.length - 1 && !complete && !failed ? (
                  <span className="ml-1 inline-block h-3 w-1.5 animate-blink bg-neon-300 align-middle" />
                ) : null}
              </p>
            ))}
          </div>
        </div>
      </div>

      {/* etapas + contadores */}
      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-8 md:px-8">
        <ol className="relative hidden grid-cols-7 gap-2 md:grid">
          <div aria-hidden className="absolute left-[7%] right-[7%] top-4 h-px bg-white/10" />
          <div
            aria-hidden
            className="absolute left-[7%] top-4 h-px bg-gradient-to-r from-prime-400 to-neon-400 shadow-[0_0_10px_rgb(34_225_255/0.7)] transition-all duration-700"
            style={{ width: `${(Math.min(stage.index, STAGE_COUNT - 1) / (STAGE_COUNT - 1)) * 86}%` }}
          />
          {ANALYSIS_STAGES.map((st, i) => {
            const isDone = i < stage.index || complete;
            const isActive = i === stage.index && !complete;
            return (
              <li key={st.key} className="relative flex flex-col items-center gap-2 text-center">
                <span
                  className={`relative z-10 inline-flex size-8 items-center justify-center rounded-full border text-xs font-semibold transition-all duration-500 ${
                    isDone
                      ? "border-transparent bg-gradient-to-br from-prime-400 to-neon-400 text-white shadow-[0_0_16px_rgb(34_225_255/0.6)]"
                      : isActive
                        ? "border-neon-300 bg-ink-900 text-neon-200 shadow-[0_0_20px_rgb(34_225_255/0.5)]"
                        : "border-white/15 bg-ink-900 text-slate-500"
                  }`}
                >
                  {isDone ? <Check className="size-4" strokeWidth={3} /> : i + 1}
                  {isActive ? <span className="absolute inset-0 animate-ping rounded-full border border-neon-300/60" /> : null}
                </span>
                <span className={`text-[11px] leading-tight ${isActive ? "text-white" : isDone ? "text-slate-300" : "text-slate-500"}`}>
                  {stageTitle(st.key, st.title)}
                </span>
              </li>
            );
          })}
        </ol>
        <div className="md:hidden">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>
              Etapa {Math.min(stage.index + 1, STAGE_COUNT)} de {STAGE_COUNT}
            </span>
            <span className="font-mono">{Math.round(percent)}%</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-prime-400 to-neon-400 transition-all duration-500" style={{ width: `${percent}%` }} />
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {counters.map((c) => (
            <div key={c.label} className="glass rounded-2xl px-4 py-3">
              <dt className="text-[11px] uppercase tracking-wider text-slate-500">{c.label}</dt>
              <dd className="mt-1 font-display text-2xl font-semibold tabular-nums text-white">{c.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
