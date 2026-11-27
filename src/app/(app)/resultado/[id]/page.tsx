import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ResultsView } from "@/components/results/ResultsView";
import { getAnalysis } from "@/lib/db";
import { paymentMode } from "@/lib/payments";
import { fulfillStripeSession } from "@/lib/payments/stripe";
import { formatPrice } from "@/lib/site";
import { toView } from "@/lib/view";

export const metadata: Metadata = {
  title: "Seu diagnóstico de currículo",
  robots: { index: false, follow: false, nocache: true },
};

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ResultPage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  let record = await getAnalysis(id);
  if (!record) notFound();

  const sessionId = typeof sp.session_id === "string" ? sp.session_id : null;
  const mode = paymentMode();

  // Retorno do Stripe: confirmamos direto com o Stripe (além do webhook) para liberar mais rápido.
  if (sessionId && !record.paidAt && mode === "stripe" && /^cs_[A-Za-z0-9_]+$/.test(sessionId)) {
    try {
      const result = await fulfillStripeSession(sessionId);
      if (result.paid) record = (await getAnalysis(id)) ?? record;
    } catch (err) {
      console.error("[resultado] falha ao confirmar sessão:", err instanceof Error ? err.message : err);
    }
  }

  const checkoutReturn = sessionId ? "success" : sp.checkout === "cancelado" ? "cancelled" : sp.pago === "1" ? "paid" : null;

  return (
    <ResultsView
      initial={toView(record)}
      price={formatPrice()}
      mockPayments={mode === "mock"}
      checkoutReturn={checkoutReturn}
    />
  );
}
