import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MockCheckout } from "@/components/results/MockCheckout";
import { getAnalysis } from "@/lib/db";
import { paymentMode } from "@/lib/payments";
import { formatPrice } from "@/lib/site";

export const metadata: Metadata = {
  title: "Pagamento simulado",
  robots: { index: false, follow: false },
};

/** Checkout SIMULADO — existe só em desenvolvimento, quando STRIPE_SECRET_KEY não está configurada. */
export default async function MockPaymentPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  if (paymentMode() !== "mock") notFound();
  const { id } = await searchParams;
  const record = id ? await getAnalysis(id) : null;
  if (!record) notFound();
  return <MockCheckout analysisId={record.id} price={formatPrice()} />;
}
