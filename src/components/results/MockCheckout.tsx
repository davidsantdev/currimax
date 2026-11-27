"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CreditCard, FlaskConical, Loader2, QrCode } from "lucide-react";

export function MockCheckout({ analysisId, price }: { analysisId: string; price: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pay = async () => {
    setLoading(true);
    setError(null);
    const res = await fetch("/api/mock-payment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ analysisId }),
    });
    if (!res.ok) {
      setError("Falha ao simular o pagamento.");
      setLoading(false);
      return;
    }
    const data = (await res.json()) as { url: string };
    router.push(data.url);
  };

  return (
    <div className="flex min-h-dvh items-center justify-center px-5 py-28">
      <div className="glass-strong w-full max-w-md rounded-[2rem] p-8">
        <p className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-300/[0.08] px-3 py-1 text-xs font-medium text-amber-100">
          <FlaskConical className="size-3.5" /> Ambiente de teste — nenhum valor é cobrado
        </p>
        <h1 className="mt-5 text-2xl font-semibold">Checkout simulado</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          Sem <code className="text-neon-200">STRIPE_SECRET_KEY</code> configurada, o site usa este pagamento de mentira para você testar o fluxo
          completo. Em produção, aqui abre o checkout seguro do Stripe (Pix e cartão).
        </p>
        <div className="mt-6 flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
          <span className="text-sm text-slate-300">Currículo Prime — currículo reconstruído</span>
          <span className="font-semibold text-white">{price}</span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-slate-400">
          <span className="flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2">
            <QrCode className="size-4" /> Pix
          </span>
          <span className="flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2">
            <CreditCard className="size-4" /> Cartão
          </span>
        </div>
        <button
          type="button"
          onClick={pay}
          disabled={loading}
          className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-emerald-400 to-emerald-600 font-semibold text-white disabled:opacity-70"
        >
          {loading ? <Loader2 className="size-4 animate-spin" /> : null}
          Simular pagamento aprovado
        </button>
        {error ? <p className="mt-3 text-center text-sm text-red-300">{error}</p> : null}
        <Link href={`/resultado/${analysisId}?checkout=cancelado`} className="mt-4 block text-center text-sm text-slate-500 hover:text-slate-300">
          Cancelar
        </Link>
      </div>
    </div>
  );
}
