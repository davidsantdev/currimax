import { after } from "next/server";
import type { GenerationEvent } from "@/lib/events";
import { ndjsonStream } from "@/lib/ndjson";
import { clientIp, rateLimit, tooManyRequests } from "@/lib/rate-limit";
import { runGeneration } from "@/lib/services/generation";

export const runtime = "nodejs";
export const maxDuration = 300;

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, ctx: Ctx) {
  const limit = rateLimit(`generate:${clientIp(req)}`, 20, 60 * 60 * 1000);
  if (!limit.ok) return tooManyRequests(limit.retryAfterSec);
  const { id } = await ctx.params;
  const { response, done } = ndjsonStream<GenerationEvent>((emit) => runGeneration(id, emit));
  after(() => done);
  return response;
}
