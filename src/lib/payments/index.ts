import "server-only";
import { demoAllowed } from "@/lib/ai/client";

/**
 * "stripe" = pagamento real; "mock" = checkout simulado (apenas desenvolvimento);
 * "unavailable" = produção sem chave configurada.
 */
export function paymentMode(): "stripe" | "mock" | "unavailable" {
  if (process.env.STRIPE_SECRET_KEY?.trim()) return "stripe";
  return demoAllowed() ? "mock" : "unavailable";
}
