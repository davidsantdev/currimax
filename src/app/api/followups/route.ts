import { aiMode, friendlyAIError } from "@/lib/ai/client";
import { demoFollowups } from "@/lib/ai/demo";
import { followupsWithAI } from "@/lib/ai/followups";
import { profileToText } from "@/lib/ai/prompts";
import { ProfileSchema } from "@/lib/ai/schemas";
import { clientIp, rateLimit, tooManyRequests } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(req: Request) {
  const limit = rateLimit(`followups:${clientIp(req)}`, 15, 60 * 60 * 1000);
  if (!limit.ok) return tooManyRequests(limit.retryAfterSec);

  const body = (await req.json().catch(() => null)) as { profile?: unknown; jobDescription?: unknown } | null;
  const parsed = ProfileSchema.safeParse(body?.profile);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? "Perfil inválido." }, { status: 400 });
  }
  const profile = parsed.data;
  const mode = aiMode();
  if (mode === "unavailable") return Response.json({ questions: [] });
  if (mode === "demo") {
    await new Promise((r) => setTimeout(r, 1400));
    return Response.json({ questions: demoFollowups(profile), demo: true });
  }
  try {
    const questions = await followupsWithAI({
      profileText: profileToText(profile),
      targetRole: profile.targetRole,
      jobDescription: typeof body?.jobDescription === "string" ? body.jobDescription.slice(0, 12_000) : null,
    });
    return Response.json({ questions });
  } catch (err) {
    console.error("[followups] falha:", err);
    // Perguntas são opcionais: em caso de falha, o fluxo segue sem elas.
    return Response.json({ questions: [], warning: friendlyAIError(err).message });
  }
}
