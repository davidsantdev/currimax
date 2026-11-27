"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, CircleCheck, KeyRound, Loader2, LockKeyhole, LockKeyholeOpen, Quote, Sparkles, ThumbsUp, Trash2, TriangleAlert } from "lucide-react";
import { SENIORITY_LABEL } from "@/lib/ai/meta";
import { removeRecent } from "@/lib/client/recent";
import type { AnalysisView } from "@/lib/view-types";
import { CategoryGrid } from "./CategoryGrid";
import { GenerationStage } from "./GenerationStage";
import { IssueList, IssueSummary } from "./IssueList";
import { LockedResume } from "./LockedResume";
import { renderMarks } from "./ResumePaper";
import { ResumeReady } from "./ResumeReady";
import { ScoreGauge } from "./ScoreGauge";
import { useGeneration } from "./useGeneration";

type Phase = "analyzing" | "failed" | "invalid" | "diagnosed" | "confirming" | "unlocking" | "generating" | "ready";

function phaseFor(view: AnalysisView, confirming: boolean): Phase {
  if (view.status === "analyzing") return "analyzing";
  if (view.status === "failed" || !view.diagnosis) return "failed";
  if (view.diagnosis.input_quality === "nao_e_curriculo") return "invalid";
  if (view.paid && view.resume) return "ready";
  if (view.paid) return "generating";
  return confirming ? "confirming" : "diagnosed";
}

export function ResultsView({
  initial,
  price,
  mockPayments,
  checkoutReturn,
}: {
  initial: AnalysisView;
  price: string;
  mockPayments: boolean;
  checkoutReturn: "success" | "cancelled" | "paid" | null;
}) {
  const router = useRouter();
  const [serverView, setServerView] = useState<AnalysisView>(initial);
  const [unlockShown, setUnlockShown] = useState(false);
  const [notice, setNotice] = useState<string | null>(checkoutReturn === "cancelled" ? "Pagamento cancelado. Seu diagnóstico continua salvo aqui." : null);
  const { state: gen, start: startGeneration } = useGeneration(serverView.id);
  const generationStarted = useRef(false);

  // O currículo recém-gerado (stream) tem prioridade sobre o último estado do servidor.
  const view: AnalysisView =
    gen.status === "done" && gen.resume ? { ...serverView, resume: gen.resume, status: "generated" } : serverView;
  const confirming = checkoutReturn === "success" && !view.paid;
  const phase = phaseFor(view, confirming);

  const refresh = useCallback(async () => {
    const res = await fetch(`/api/analyses/${serverView.id}`, { cache: "no-store" });
    if (res.ok) setServerView((await res.json()) as AnalysisView);
  }, [serverView.id]);

  // Polling: análise ainda rodando ou pagamento aguardando confirmação (ex.: Pix)
  useEffect(() => {
    if (phase !== "analyzing" && phase !== "confirming") return;
    const id = window.setInterval(() => void refresh(), phase === "analyzing" ? 2500 : 3000);
    return () => window.clearInterval(id);
  }, [phase, refresh]);

  // Pago e sem currículo: anima o desbloqueio e inicia a geração (uma única vez)
  useEffect(() => {
    if (phase !== "generating" || generationStarted.current) return;
    generationStarted.current = true;
    setUnlockShown(true);
    void startGeneration();
  }, [phase, startGeneration]);

  const deleteData = async () => {
    if (!window.confirm("Excluir definitivamente esta análise e todos os dados enviados? Esta ação não pode ser desfeita.")) return;
    await fetch(`/api/analyses/${view.id}`, { method: "DELETE" });
    removeRecent(view.id);
    router.push("/?dados=excluidos");
  };

  const d = view.diagnosis;
  const firstName = d?.candidate_first_name?.trim();

  /* ── estados simples ─────────────────────────────────────── */
  if (phase === "analyzing") {
    return (
      <Center>
        <Loader2 className="size-10 animate-spin text-prime-300" />
        <p className="mt-5 font-display text-2xl font-semibold text-white">Sua análise ainda está em andamento</p>
        <p className="mt-2 text-slate-400">Isso leva cerca de um minuto. Esta página atualiza sozinha.</p>
      </Center>
    );
  }
  if (phase === "failed") {
    return (
      <Center>
        <TriangleAlert className="size-10 text-amber-300" />
        <p className="mt-5 font-display text-2xl font-semibold text-white">Esta análise não foi concluída</p>
        <p className="mt-2 max-w-md text-slate-400">Algo interrompeu o processamento. Envie seu currículo novamente — leva só um minuto.</p>
        <Link href="/analise-de-curriculo" className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-b from-prime-400 to-prime-600 px-6 text-sm font-semibold text-white">
          Analisar novamente <ArrowRight className="size-4" />
        </Link>
      </Center>
    );
  }
  if (phase === "invalid") {
    return (
      <Center>
        <TriangleAlert className="size-10 text-amber-300" />
        <p className="mt-5 font-display text-2xl font-semibold text-white">Isso não parece ser um currículo</p>
        <p className="mt-2 max-w-md text-slate-400">
          Não encontramos informações profissionais suficientes no material enviado. Envie seu currículo ou crie um do zero com perguntas guiadas.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/analise-de-curriculo" className="inline-flex h-11 items-center rounded-full bg-gradient-to-b from-prime-400 to-prime-600 px-6 text-sm font-semibold text-white">
            Enviar outro arquivo
          </Link>
          <Link href="/criar-curriculo" className="inline-flex h-11 items-center rounded-full border border-white/15 px-6 text-sm text-white hover:bg-white/[0.06]">
            Criar do zero
          </Link>
        </div>
      </Center>
    );
  }

  if (!d) return null;

  /* ── currículo desbloqueado ──────────────────────────────── */
  if (phase === "ready" && view.resume) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 pb-24 pt-28 md:px-8">
        <Banner tone="success">
          <CircleCheck className="size-5 shrink-0" />
          <span>
            <strong>Currículo desbloqueado.</strong> Revise, complete os campos destacados e baixe o PDF. Guarde este link — ele é o seu acesso.
          </span>
        </Banner>
        <div className="mt-6">
          <ResumeReady analysisId={view.id} initialResume={view.resume} previousScore={d.overall_score} demo={view.demo} />
        </div>
        <Footnote onDelete={deleteData} />
      </div>
    );
  }

  if (phase === "generating") {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 pb-24 pt-28 md:px-8">
        {unlockShown ? <UnlockOverlay onDone={() => setUnlockShown(false)} /> : null}
        <Banner tone="success">
          <CircleCheck className="size-5 shrink-0" />
          <span>
            <strong>Pagamento confirmado.</strong> Acompanhe a IA reconstruindo seu currículo em tempo real.
          </span>
        </Banner>
        <div className="mt-6">
          <GenerationStage
            state={gen}
            onRetry={() => {
              generationStarted.current = true;
              void startGeneration();
            }}
          />
        </div>
      </div>
    );
  }

  /* ── diagnóstico + paywall ───────────────────────────────── */
  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-24 pt-28 md:px-8">
      {notice ? (
        <Banner tone="info" onClose={() => setNotice(null)}>
          {notice}
        </Banner>
      ) : null}
      {phase === "confirming" ? (
        <Banner tone="info">
          <Loader2 className="size-5 shrink-0 animate-spin" />
          <span>
            <strong>Confirmando seu pagamento…</strong> Se você pagou com Pix, isso pode levar alguns instantes. A página atualiza sozinha.
          </span>
        </Banner>
      ) : null}
      {view.demo ? (
        <Banner tone="muted">Modo demonstração (sem chave de IA configurada): diagnóstico gerado por heurísticas locais, apenas para testes.</Banner>
      ) : null}

      {/* Cabeçalho do diagnóstico */}
      <section className="mt-4 grid items-center gap-8 lg:grid-cols-[auto_1fr]">
        <div className="mx-auto">
          <ScoreGauge score={d.overall_score} />
        </div>
        <div>
          <p className="text-sm text-slate-400">
            Diagnóstico {view.mode === "create" ? "do seu perfil" : "do seu currículo"} · {d.detected_role} · {SENIORITY_LABEL[d.seniority]}
          </p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight md:text-[2.6rem]">
            {firstName ? `${firstName}, ` : ""}
            <span className="text-gradient">encontramos {d.issues.length} pontos</span> que estão custando entrevistas.
          </h1>
          <p className="mt-4 flex gap-3 text-lg leading-relaxed text-slate-300">
            <Quote className="mt-1 size-5 shrink-0 text-prime-300" />
            {d.verdict}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <IssueSummary diagnosis={d} />
            <span className="inline-flex items-center gap-2 text-sm text-slate-400">
              Potencial após a reconstrução:
              <strong className="rounded-lg bg-emerald-400/15 px-2 py-0.5 text-emerald-300 ring-1 ring-emerald-400/30">{d.potential_score}/100</strong>
            </span>
          </div>
          {d.input_quality === "insuficiente" ? (
            <p className="mt-4 rounded-2xl border border-warn-400/30 bg-warn-400/[0.07] px-4 py-3 text-sm text-amber-100">
              Seu material tem pouca informação. Para um resultado ainda melhor, considere{" "}
              <Link href="/criar-curriculo" className="underline underline-offset-2">
                criar do zero com perguntas guiadas
              </Link>
              .
            </p>
          ) : null}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-semibold md:text-2xl">Sua nota em cada dimensão</h2>
        <div className="mt-5">
          <CategoryGrid diagnosis={d} />
        </div>
      </section>

      <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <section className="min-w-0">
          <h2 className="text-xl font-semibold md:text-2xl">O que está te eliminando</h2>
          <p className="mt-1.5 text-sm text-slate-400">Do mais grave ao menos grave, com o trecho exato quando possível.</p>
          <div className="mt-5">
            <IssueList diagnosis={d} />
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <div className="glass rounded-3xl p-5">
              <p className="flex items-center gap-2 font-sans text-sm font-semibold text-white">
                <ThumbsUp className="size-4 text-emerald-300" /> Seus pontos fortes
              </p>
              <ul className="mt-3 space-y-2">
                {d.strengths.map((s) => (
                  <li key={s} className="flex gap-2 text-sm text-slate-300">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-emerald-300" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            <div className="glass rounded-3xl p-5">
              <p className="flex items-center gap-2 font-sans text-sm font-semibold text-white">
                <KeyRound className="size-4 text-amber-300" /> Palavras-chave que faltam
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {d.missing_keywords.slice(0, 3).map((k) => (
                  <span key={k} className="rounded-full border border-amber-300/30 bg-amber-300/[0.07] px-3 py-1 text-xs text-amber-100">
                    {k}
                  </span>
                ))}
                {d.missing_keywords.length > 3 ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-slate-400">
                    <LockKeyhole className="size-3" /> +{d.missing_keywords.length - 3} no currículo novo
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          {d.sample_rewrite ? (
            <div className="glass-strong mt-5 overflow-hidden rounded-3xl">
              <div className="flex items-center gap-2 border-b border-white/[0.06] px-5 py-3">
                <Sparkles className="size-4 text-neon-300" />
                <p className="font-sans text-sm font-semibold text-white">Amostra da reconstrução</p>
                <span className="text-xs text-slate-500">· um trecho seu, reescrito pela metodologia</span>
              </div>
              <div className="grid md:grid-cols-2">
                <div className="border-b border-white/[0.06] p-5 md:border-b-0 md:border-r">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-red-300/80">Antes</p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400 line-through decoration-red-400/40">{d.sample_rewrite.before}</p>
                </div>
                <div className="bg-emerald-400/[0.04] p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">Depois</p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-100">{renderMarks(d.sample_rewrite.after)}</p>
                </div>
              </div>
            </div>
          ) : null}
        </section>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <LockedResume
            analysisId={view.id}
            price={price}
            currentScore={d.overall_score}
            potentialScore={d.potential_score}
            mockPayments={mockPayments}
          />
        </aside>
      </div>

      <Footnote onDelete={deleteData} />
    </div>
  );
}

function Center({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-[80vh] flex-col items-center justify-center px-6 pt-20 text-center">{children}</div>;
}

function Banner({
  tone,
  children,
  onClose,
}: {
  tone: "success" | "info" | "muted";
  children: React.ReactNode;
  onClose?: () => void;
}) {
  const style =
    tone === "success"
      ? "border-emerald-400/30 bg-emerald-400/[0.08] text-emerald-100"
      : tone === "info"
        ? "border-prime-400/30 bg-prime-500/[0.1] text-prime-100"
        : "border-white/10 bg-white/[0.03] text-slate-400";
  return (
    <div className={`mb-3 flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm ${style}`}>
      {children}
      {onClose ? (
        <button type="button" onClick={onClose} className="ml-auto text-xs opacity-70 hover:opacity-100">
          fechar
        </button>
      ) : null}
    </div>
  );
}

function Footnote({ onDelete }: { onDelete: () => void }) {
  return (
    <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-white/[0.06] pt-6 text-xs text-slate-500 md:flex-row">
      <p>Guarde este link: ele é o acesso ao seu diagnóstico e ao seu currículo.</p>
      <button type="button" onClick={onDelete} className="inline-flex items-center gap-1.5 hover:text-red-300">
        <Trash2 className="size-3.5" /> Excluir meus dados
      </button>
    </div>
  );
}

function UnlockOverlay({ onDone }: { onDone: () => void }) {
  const callback = useRef(onDone);
  useEffect(() => {
    callback.current = onDone;
  });
  useEffect(() => {
    const t = window.setTimeout(() => callback.current(), 2300);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <div className="pointer-events-none fixed inset-0 z-[90] flex items-center justify-center bg-ink-950/80 backdrop-blur-sm">
      <div className="relative flex flex-col items-center">
        <span aria-hidden className="absolute size-72 animate-flash rounded-full bg-prime-400/40 blur-3xl" />
        <span aria-hidden className="absolute size-44 animate-ping rounded-full border border-neon-300/40" />
        <span className="relative inline-flex size-28 animate-rise items-center justify-center rounded-[2rem] bg-gradient-to-br from-prime-400 to-neon-500 shadow-[0_0_120px_rgb(99_102_241/0.9)]">
          <LockKeyholeOpen className="size-12 text-white" />
        </span>
        <p className="relative mt-8 animate-rise font-display text-3xl font-semibold text-white [animation-delay:200ms]">Desbloqueado</p>
        <p className="relative mt-2 animate-rise text-slate-300 [animation-delay:320ms]">Iniciando a reconstrução do seu currículo…</p>
      </div>
    </div>
  );
}
