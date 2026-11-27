import "server-only";
import Stripe from "stripe";
import { markPaid, upsertPayment } from "@/lib/db";
import { sendUnlockEmail } from "@/lib/email";
import { absoluteUrl, site } from "@/lib/site";

/**
 * Stripe Checkout (página hospedada pelo Stripe).
 * Métodos de pagamento dinâmicos: habilite Cartão e Pix no Dashboard do Stripe
 * (Settings → Payment methods). Não fixamos `payment_method_types` no código.
 */

let stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (!stripe) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error("STRIPE_SECRET_KEY ausente");
    stripe = new Stripe(key, {
      appInfo: { name: "curriculo-prime", url: site.url },
    });
  }
  return stripe;
}

/** Rótulo fixo para identificar este fluxo de checkout no Dashboard. */
const INTEGRATION_IDENTIFIER = "curriculo_prime_desbloqueio_qhzrwtkm";

export async function createStripeCheckout(analysisId: string): Promise<string> {
  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    locale: "pt-BR",
    client_reference_id: analysisId,
    metadata: { analysisId },
    payment_intent_data: { metadata: { analysisId } },
    integration_identifier: INTEGRATION_IDENTIFIER,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: site.price.currency,
          unit_amount: site.price.amountCents,
          product_data: {
            name: `${site.name} — Currículo reconstruído`,
            description:
              "Currículo reescrito e otimizado para ATS, relatório completo de melhorias, PDF e Word prontos para enviar e textos para o LinkedIn.",
          },
        },
      },
    ],
    success_url: `${absoluteUrl(`/resultado/${analysisId}`)}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${absoluteUrl(`/resultado/${analysisId}`)}?checkout=cancelado`,
  });
  if (!session.url) throw new Error("Stripe não retornou URL de checkout");
  return session.url;
}

/**
 * Concede o acesso a partir de uma Checkout Session. Idempotente: é chamada
 * pelo webhook e também na página de retorno (o que chegar primeiro vence).
 * Só libera quando payment_status != 'unpaid' (Pix e outros métodos podem
 * confirmar depois — nesse caso o webhook async_payment_succeeded libera).
 */
export async function fulfillStripeSession(sessionId: string): Promise<{ analysisId: string | null; paid: boolean }> {
  const session = await getStripe().checkout.sessions.retrieve(sessionId);
  const analysisId = session.client_reference_id ?? session.metadata?.analysisId ?? null;
  if (!analysisId) return { analysisId: null, paid: false };

  await upsertPayment({
    id: session.id,
    analysisId,
    provider: "stripe",
    status: session.payment_status,
    amountCents: session.amount_total ?? null,
    currency: session.currency ?? null,
  });

  if (session.status === "complete" && session.payment_status !== "unpaid") {
    const email = session.customer_details?.email ?? null;
    const { newlyPaid } = await markPaid(analysisId, {
      provider: "stripe",
      ref: session.id,
      amountCents: session.amount_total ?? null,
      currency: session.currency ?? null,
      email,
    });
    if (newlyPaid && email) await sendUnlockEmail(email, analysisId);
    return { analysisId, paid: true };
  }
  return { analysisId, paid: false };
}

export async function markStripeSessionFailed(session: Stripe.Checkout.Session): Promise<void> {
  const analysisId = session.client_reference_id ?? session.metadata?.analysisId;
  if (!analysisId) return;
  await upsertPayment({
    id: session.id,
    analysisId,
    provider: "stripe",
    status: "failed",
    amountCents: session.amount_total ?? null,
    currency: session.currency ?? null,
  });
}
