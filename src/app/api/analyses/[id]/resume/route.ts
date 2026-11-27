import { ResumeEditSchema, normalizeResume } from "@/lib/ai/schemas";
import { getAnalysis, updateResume } from "@/lib/db";
import { clientIp, rateLimit, tooManyRequests } from "@/lib/rate-limit";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ id: string }> };

/** Salva as edições feitas pelo usuário no currículo já desbloqueado. */
export async function PUT(req: Request, ctx: Ctx) {
  const limit = rateLimit(`resume-edit:${clientIp(req)}`, 120, 10 * 60 * 1000);
  if (!limit.ok) return tooManyRequests(limit.retryAfterSec);
  const { id } = await ctx.params;
  const record = await getAnalysis(id);
  if (!record || !record.paidAt || record.status !== "generated") {
    return Response.json({ error: "Currículo indisponível para edição." }, { status: 403 });
  }
  const body = await req.json().catch(() => null);
  const parsed = ResumeEditSchema.safeParse(body?.resume);
  if (!parsed.success || JSON.stringify(parsed.data).length > 60_000) {
    return Response.json({ error: "Dados do currículo inválidos." }, { status: 400 });
  }
  const ok = await updateResume(id, normalizeResume(parsed.data));
  return Response.json({ ok }, { status: ok ? 200 : 409 });
}
