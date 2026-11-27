import { after } from "next/server";
import { ProfileSchema } from "@/lib/ai/schemas";
import type { AnalysisEvent } from "@/lib/events";
import { ndjsonStream } from "@/lib/ndjson";
import { clientIp, rateLimit, tooManyRequests } from "@/lib/rate-limit";
import { runAnalysis, type AnalysisRequest } from "@/lib/services/analysis";
import { verifyTurnstile } from "@/lib/turnstile";

export const runtime = "nodejs";
export const maxDuration = 300;

const BOT_CHECK_FAILED = "Não conseguimos confirmar que você não é um robô. Atualize a página e tente novamente.";

function field(value: FormDataEntryValue | null | undefined, max: number): string | null {
  if (typeof value !== "string") return null;
  const v = value.trim();
  return v ? v.slice(0, max) : null;
}

export async function POST(req: Request) {
  const ip = clientIp(req);
  const hourly = rateLimit(`analyses:h:${ip}`, 8, 60 * 60 * 1000);
  if (!hourly.ok) return tooManyRequests(hourly.retryAfterSec);
  const daily = rateLimit(`analyses:d:${ip}`, 25, 24 * 60 * 60 * 1000);
  if (!daily.ok) return tooManyRequests(daily.retryAfterSec);

  let request: AnalysisRequest;
  const contentType = req.headers.get("content-type") ?? "";

  if (contentType.includes("multipart/form-data")) {
    let form: FormData;
    try {
      form = await req.formData();
    } catch {
      return Response.json({ error: "Não foi possível ler o envio. Tente novamente." }, { status: 400 });
    }
    // Honeypot anti-bot: campo invisível que humanos não preenchem.
    if (field(form.get("company_website"), 200)) {
      return Response.json({ error: "Envio inválido." }, { status: 400 });
    }
    if (!(await verifyTurnstile(field(form.get("cf_token"), 4096), ip))) {
      return Response.json({ error: BOT_CHECK_FAILED }, { status: 403 });
    }
    const fileEntry = form.get("file");
    const file = fileEntry instanceof File && fileEntry.size > 0 ? fileEntry : null;
    const text = field(form.get("text"), 60_000);
    if (!file && !text) {
      return Response.json({ error: "Envie um arquivo ou cole o texto do seu currículo." }, { status: 400 });
    }
    request = {
      mode: "upload",
      file,
      text,
      targetRole: field(form.get("targetRole"), 120),
      jobDescription: field(form.get("jobDescription"), 12_000),
    };
  } else {
    const body = (await req.json().catch(() => null)) as { profile?: unknown; jobDescription?: unknown; cfToken?: unknown } | null;
    if (!(await verifyTurnstile(typeof body?.cfToken === "string" ? body.cfToken : null, ip))) {
      return Response.json({ error: BOT_CHECK_FAILED }, { status: 403 });
    }
    const parsed = ProfileSchema.safeParse(body?.profile);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      return Response.json({ error: first?.message ?? "Dados do perfil inválidos." }, { status: 400 });
    }
    request = {
      mode: "create",
      profile: parsed.data,
      jobDescription: typeof body?.jobDescription === "string" ? body.jobDescription.trim().slice(0, 12_000) || null : null,
    };
  }

  const { response, done } = ndjsonStream<AnalysisEvent>((emit) => runAnalysis(request, emit));
  after(() => done);
  return response;
}
