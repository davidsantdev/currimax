import { getAnalysis, markPaid, upsertPayment } from "@/lib/db";
import { paymentMode } from "@/lib/payments";

export const runtime = "nodejs";

/** Pagamento SIMULADO — só existe em desenvolvimento (sem STRIPE_SECRET_KEY). */
export async function POST(req: Request) {
  if (paymentMode() !== "mock") {
    return Response.json({ error: "Indisponível." }, { status: 404 });
  }
  const body = (await req.json().catch(() => null)) as { analysisId?: unknown } | null;
  const id = typeof body?.analysisId === "string" ? body.analysisId : "";
  const record = await getAnalysis(id);
  if (!record || !record.diagnosis) return Response.json({ error: "Análise não encontrada." }, { status: 404 });

  const ref = `mock_${Date.now()}`;
  await upsertPayment({ id: ref, analysisId: id, provider: "mock", status: "paid", amountCents: 0, currency: "brl" });
  await markPaid(id, { provider: "mock", ref, amountCents: 0, currency: "brl", email: null });
  return Response.json({ ok: true, url: `/resultado/${id}?pago=1` });
}
