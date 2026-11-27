import { purgeExpired } from "@/lib/db";
import { site } from "@/lib/site";

export const runtime = "nodejs";

/**
 * Rotina diária de retenção de dados (LGPD). Agendada em vercel.json.
 * A Vercel envia `Authorization: Bearer <CRON_SECRET>`.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Não autorizado", { status: 401 });
  }
  const removed = await purgeExpired({ unpaidDays: site.retention.unpaidDays, paidDays: site.retention.paidDays });
  return Response.json({ ok: true, removed });
}
