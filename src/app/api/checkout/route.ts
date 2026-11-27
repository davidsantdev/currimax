import { getAnalysis } from "@/lib/db";
import { paymentMode } from "@/lib/payments";
import { createStripeCheckout } from "@/lib/payments/stripe";
import { clientIp, rateLimit, tooManyRequests } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const limit = rateLimit(`checkout:${clientIp(req)}`, 20, 60 * 60 * 1000);
  if (!limit.ok) return tooManyRequests(limit.retryAfterSec);

  const body = (await req.json().catch(() => null)) as { analysisId?: unknown } | null;
  const analysisId = typeof body?.analysisId === "string" ? body.analysisId : "";
  const record = await getAnalysis(analysisId);
  if (!record || !record.diagnosis) {
    return Response.json({ error: "Análise não encontrada." }, { status: 404 });
  }
  if (record.diagnosis.input_quality === "nao_e_curriculo") {
    return Response.json({ error: "O material enviado não parece ser um currículo." }, { status: 400 });
  }
  if (record.paidAt) {
    return Response.json({ url: `/resultado/${record.id}`, alreadyPaid: true });
  }

  const mode = paymentMode();
  if (mode === "unavailable") {
    return Response.json({ error: "Pagamentos temporariamente indisponíveis. Tente novamente em instantes." }, { status: 503 });
  }
  if (mode === "mock") {
    return Response.json({ url: `/pagamento/simulado?id=${encodeURIComponent(record.id)}`, mock: true });
  }

  try {
    const url = await createStripeCheckout(record.id);
    return Response.json({ url });
  } catch (err) {
    console.error("[checkout] falha ao criar sessão:", err instanceof Error ? err.message : err);
    return Response.json({ error: "Não foi possível iniciar o pagamento. Tente novamente." }, { status: 502 });
  }
}
