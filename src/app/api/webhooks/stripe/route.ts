import type Stripe from "stripe";
import { fulfillStripeSession, getStripe, markStripeSessionFailed } from "@/lib/payments/stripe";

export const runtime = "nodejs";

/**
 * Webhook do Stripe — fonte de verdade do pagamento.
 * Eventos: checkout.session.completed, checkout.session.async_payment_succeeded,
 * checkout.session.async_payment_failed.
 */
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !process.env.STRIPE_SECRET_KEY) {
    return new Response("Webhook não configurado", { status: 503 });
  }
  const signature = req.headers.get("stripe-signature");
  if (!signature) return new Response("Assinatura ausente", { status: 400 });

  const payload = await req.text();
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(payload, signature, secret);
  } catch {
    return new Response("Assinatura inválida", { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded":
        await fulfillStripeSession(event.data.object.id);
        break;
      case "checkout.session.async_payment_failed":
        await markStripeSessionFailed(event.data.object);
        break;
      default:
        break;
    }
  } catch (err) {
    console.error("[stripe-webhook] falha ao processar", event.type, err instanceof Error ? err.message : err);
    // 500 faz o Stripe reenviar o evento depois.
    return new Response("Erro ao processar", { status: 500 });
  }

  return Response.json({ received: true });
}
