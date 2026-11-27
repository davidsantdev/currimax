"use client";

import { useState } from "react";
import { ArrowRight, Check, Loader2, LockKeyhole, ShieldCheck } from "lucide-react";
import { errorMessage } from "@/lib/client/ndjson";

const included = [
  "Currículo completo reconstruído pela IA",
  "Otimizado para sistemas de triagem (ATS)",
  "PDF profissional pronto para enviar",
  "Relatório de cada melhoria",
  "Título e “Sobre” para o LinkedIn",
];

/** Prévia "fantasma": formas genéricas desfocadas — nenhum conteúdo real sai do servidor antes do pagamento. */
function GhostResume() {
  const widths = [92, 78, 85, 60, 88, 72, 95, 66, 81, 58, 90, 74];
  return (
    <div aria-hidden className="pointer-events-none select-none rounded-2xl bg-white p-6 [filter:blur(3.5px)]">
      <div className="h-4 w-1/2 rounded bg-slate-800" />
      <div className="mt-2 h-2.5 w-3/4 rounded bg-indigo-400/80" />
      <div className="mt-2 h-2 w-2/3 rounded bg-slate-300" />
      <div className="mt-5 h-2 w-28 rounded bg-indigo-500/70" />
      <div className="mt-2 space-y-1.5">
        {widths.slice(0, 3).map((w, i) => (
          <div key={i} className="h-1.5 rounded bg-slate-300" style={{ width: `${w}%` }} />
        ))}
      </div>
      <div className="mt-5 h-2 w-36 rounded bg-indigo-500/70" />
      <div className="mt-2 h-2 w-1/2 rounded bg-slate-700" />
      <div className="mt-2 space-y-1.5">
        {widths.slice(3).map((w, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <span className="size-1 rounded-full bg-slate-500" />
            <div className="h-1.5 rounded bg-slate-300" style={{ width: `${w}%` }} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function LockedResume({
  analysisId,
  price,
  currentScore,
  potentialScore,
  mockPayments,
  compact = false,
}: {
  analysisId: string;
  price: string;
  currentScore: number;
  potentialScore: number;
  mockPayments: boolean;
  compact?: boolean;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkout = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ analysisId }),
      });
      if (!res.ok) {
        setError(await errorMessage(res, "Não foi possível iniciar o pagamento."));
        setLoading(false);
        return;
      }
      const data = (await res.json()) as { url: string };
      window.location.href = data.url;
    } catch {
      setError("Falha de conexão. Tente novamente.");
      setLoading(false);
    }
  };

  return (
    <div className="glass-strong border-gradient relative overflow-hidden rounded-[2rem] p-6 shadow-glow md:p-7">
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-prime-500/25 blur-[90px]" />

      {!compact ? (
        <div className="relative">
          <div className="relative overflow-hidden rounded-2xl ring-1 ring-white/10">
            <GhostResume />
            <div className="absolute inset-0 bg-gradient-to-b from-ink-950/10 via-ink-950/40 to-ink-950/85" />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="relative inline-flex size-16 items-center justify-center rounded-2xl bg-ink-950/80 ring-1 ring-prime-300/40 shadow-[0_0_40px_rgb(99_102_241/0.6)]">
                <LockKeyhole className="size-7 text-prime-200" />
                <span className="absolute inset-0 animate-ping rounded-2xl ring-1 ring-prime-300/40" />
              </span>
              <p className="mt-3 rounded-full bg-ink-950/80 px-3 py-1 text-xs font-medium text-slate-200">Currículo bloqueado</p>
            </div>
          </div>
        </div>
      ) : null}

      <div className={`relative ${compact ? "" : "mt-6"}`}>
        <p className="font-display text-xl font-semibold text-white">Desbloqueie seu currículo reconstruído</p>
        <div className="mt-3 flex items-center gap-3 text-sm">
          <span className="rounded-xl bg-white/[0.05] px-3 py-1.5 font-semibold text-slate-300">{currentScore}</span>
          <ArrowRight className="size-4 text-slate-500" />
          <span className="rounded-xl bg-emerald-400/15 px-3 py-1.5 font-semibold text-emerald-300 ring-1 ring-emerald-400/30">
            até {potentialScore}
          </span>
          <span className="text-xs text-slate-500">score potencial</span>
        </div>

        <ul className="mt-5 space-y-2.5">
          {included.map((item) => (
            <li key={item} className="flex gap-2.5 text-sm text-slate-300">
              <span className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-prime-400 to-neon-400">
                <Check className="size-3 text-white" strokeWidth={3} />
              </span>
              {item}
            </li>
          ))}
        </ul>

        <div className="mt-6 flex items-end justify-between">
          <div>
            <p className="font-display text-3xl font-semibold text-white">{price}</p>
            <p className="text-xs text-slate-500">pagamento único · sem assinatura</p>
          </div>
        </div>

        <button
          type="button"
          onClick={checkout}
          disabled={loading}
          className="group relative mt-5 inline-flex h-14 w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-b from-prime-400 to-prime-600 text-base font-semibold text-white shadow-[0_14px_50px_-12px_rgb(99_102_241/1),inset_0_1px_0_rgb(255_255_255/0.25)] transition-all hover:brightness-110 disabled:opacity-70"
        >
          <span aria-hidden className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />
          {loading ? <Loader2 className="size-5 animate-spin" /> : <LockKeyhole className="size-5" />}
          {loading ? "Abrindo pagamento seguro…" : `Desbloquear por ${price}`}
        </button>
        {error ? <p className="mt-3 text-center text-sm text-red-300">{error}</p> : null}
        <p className="mt-3 flex items-center justify-center gap-2 text-xs text-slate-500">
          <ShieldCheck className="size-4 text-aqua-400" />
          {mockPayments ? "Ambiente de teste: pagamento simulado" : "Pix ou cartão · pagamento seguro via Stripe"}
        </p>
      </div>
    </div>
  );
}
