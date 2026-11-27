import "server-only";

/**
 * Limitador simples em memória (janela deslizante por chave).
 * Em produção com várias instâncias, troque por Upstash/Redis — a interface é a mesma.
 */
const hits = new Map<string, number[]>();

export function rateLimit(key: string, limit: number, windowMs: number): { ok: boolean; retryAfterSec: number } {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (list.length >= limit) {
    hits.set(key, list);
    const retryAfterSec = Math.ceil((windowMs - (now - list[0])) / 1000);
    return { ok: false, retryAfterSec };
  }
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) {
    for (const [k, v] of hits) {
      if (!v.length || now - v[v.length - 1] > windowMs) hits.delete(k);
    }
  }
  return { ok: true, retryAfterSec: 0 };
}

export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]!.trim();
  return req.headers.get("x-real-ip") ?? "local";
}

export function tooManyRequests(retryAfterSec: number, message = "Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente novamente.") {
  return Response.json(
    { error: message },
    { status: 429, headers: { "Retry-After": String(retryAfterSec) } },
  );
}
