import "server-only";
import { absoluteUrl, site } from "@/lib/site";

/**
 * E-mail opcional com o link do resultado após o pagamento (via Resend).
 * Ative definindo RESEND_API_KEY e EMAIL_FROM (domínio verificado no Resend).
 * Sem essas variáveis, nada é enviado.
 */
export async function sendUnlockEmail(to: string, analysisId: string): Promise<void> {
  const key = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  if (!key || !from || !to) return;

  const url = absoluteUrl(`/resultado/${analysisId}`);
  const html = `
<div style="font-family:Arial,Helvetica,sans-serif;max-width:520px;margin:0 auto;color:#111827">
  <h1 style="font-size:22px;margin:0 0 12px">Seu currículo novo está liberado ✨</h1>
  <p style="font-size:15px;line-height:1.6;margin:0 0 16px">
    Obrigado por usar o ${site.name}! O seu currículo reconstruído já está disponível.
    Use o botão abaixo para acessar, revisar, completar os campos destacados e baixar o PDF.
  </p>
  <p style="margin:24px 0">
    <a href="${url}" style="background:#5148e6;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:bold;display:inline-block">
      Abrir meu currículo
    </a>
  </p>
  <p style="font-size:13px;color:#6b7280;line-height:1.6">
    Guarde este e-mail: o link é o seu acesso. Se não conseguir clicar, copie e cole no navegador:<br>${url}
  </p>
</div>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        subject: `Seu currículo está pronto — ${site.name}`,
        html,
        text: `Seu currículo reconstruído está liberado. Acesse: ${url}`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("[email] falha ao enviar:", res.status);
  } catch (err) {
    console.error("[email] erro:", err instanceof Error ? err.message : err);
  }
}
