import { deleteAnalysis, getAnalysis } from "@/lib/db";
import { clientIp, rateLimit, tooManyRequests } from "@/lib/rate-limit";
import { toView } from "@/lib/view";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: Request, ctx: Ctx) {
  const limit = rateLimit(`view:${clientIp(req)}`, 240, 10 * 60 * 1000);
  if (!limit.ok) return tooManyRequests(limit.retryAfterSec);
  const { id } = await ctx.params;
  const record = await getAnalysis(id);
  if (!record) return Response.json({ error: "Análise não encontrada." }, { status: 404 });
  return Response.json(toView(record), { headers: { "Cache-Control": "no-store" } });
}

/** Exclusão definitiva dos dados (direito do titular — LGPD). */
export async function DELETE(req: Request, ctx: Ctx) {
  const limit = rateLimit(`delete:${clientIp(req)}`, 20, 60 * 60 * 1000);
  if (!limit.ok) return tooManyRequests(limit.retryAfterSec);
  const { id } = await ctx.params;
  const record = await getAnalysis(id);
  if (!record) return Response.json({ ok: true });
  await deleteAnalysis(id);
  return Response.json({ ok: true });
}
