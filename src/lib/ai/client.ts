import "server-only";
import Anthropic from "@anthropic-ai/sdk";

/** Modelo padrão: Claude Opus 5.5 (configurável por ANTHROPIC_MODEL). */
export const AI_MODEL = process.env.ANTHROPIC_MODEL?.trim() || "claude-opus-5-5";

type Effort = "low" | "medium" | "high" | "xhigh" | "max";
const EFFORTS: Effort[] = ["low", "medium", "high", "xhigh", "max"];

function effortFromEnv(name: string, fallback: Effort): Effort {
  const value = process.env[name]?.trim() as Effort | undefined;
  return value && EFFORTS.includes(value) ? value : fallback;
}

export const AI_EFFORT = {
  diagnose: effortFromEnv("AI_EFFORT_DIAGNOSE", "medium"),
  generate: effortFromEnv("AI_EFFORT_GENERATE", "high"),
  followups: effortFromEnv("AI_EFFORT_FOLLOWUPS", "low"),
  transcribe: effortFromEnv("AI_EFFORT_TRANSCRIBE", "low"),
} as const;

/**
 * Fallback no servidor em caso de recusa por política (raro neste domínio):
 * a própria API reexecuta a requisição num modelo substituto, na mesma chamada.
 */
export const REFUSAL_FALLBACK = {
  betas: ["server-side-fallback-2026-07-01"],
  fallbacks: "default",
} as const;

export function hasAIKey(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY?.trim() || process.env.ANTHROPIC_AUTH_TOKEN?.trim());
}

export function demoAllowed(): boolean {
  return process.env.NODE_ENV !== "production" || process.env.ALLOW_DEMO_MODE === "true";
}

/** "live" usa a IA real; "demo" usa heurísticas locais (apenas dev); "unavailable" bloqueia. */
export function aiMode(): "live" | "demo" | "unavailable" {
  if (hasAIKey()) return "live";
  return demoAllowed() ? "demo" : "unavailable";
}

let client: Anthropic | null = null;

export function getAnthropic(): Anthropic {
  if (!client) {
    client = new Anthropic({ maxRetries: 2, timeout: 10 * 60 * 1000 });
  }
  return client;
}

/** Erros da API (rede, limite, autenticação…) — diferente de falha ao interpretar a saída. */
export function isApiError(err: unknown): boolean {
  return err instanceof Anthropic.APIError;
}

/**
 * Aguarda a mensagem final do stream. Se o helper de parsing estruturado falhar
 * (saída fora do schema), devolvemos null para tentar o parsing manual do texto,
 * em vez de perder a resposta inteira. Erros de API são repassados.
 */
export async function finalMessageOrNull<T>(stream: { finalMessage: () => Promise<T> }): Promise<T | null> {
  try {
    return await stream.finalMessage();
  } catch (err) {
    if (isApiError(err)) throw err;
    console.warn("[ai] falha no parsing estruturado, tentando parsing manual:", err instanceof Error ? err.message : err);
    return null;
  }
}

export class AIError extends Error {
  constructor(
    message: string,
    public code: "refusal" | "truncated" | "invalid_output" | "api" | "unavailable",
  ) {
    super(message);
  }
}

/** Mensagem amigável a partir de erros da SDK, sem vazar detalhes internos. */
export function friendlyAIError(err: unknown): { message: string; retryable: boolean } {
  if (err instanceof AIError) {
    switch (err.code) {
      case "refusal":
        return { message: "Não foi possível analisar este conteúdo. Revise o material enviado e tente novamente.", retryable: false };
      case "unavailable":
        return { message: "A análise está temporariamente indisponível. Tente novamente em instantes.", retryable: true };
      default:
        return { message: "A IA não conseguiu concluir agora. Tente novamente em instantes.", retryable: true };
    }
  }
  if (err instanceof Anthropic.RateLimitError) {
    return { message: "Estamos com alta demanda neste momento. Tente novamente em 1 minuto.", retryable: true };
  }
  if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError) {
    console.error("[ai] credencial inválida ou sem permissão");
    return { message: "A análise está temporariamente indisponível. Tente novamente mais tarde.", retryable: true };
  }
  if (err instanceof Anthropic.BadRequestError) {
    console.error("[ai] requisição inválida:", err.message);
    return { message: "Não conseguimos processar este material. Tente enviar em outro formato.", retryable: false };
  }
  if (err instanceof Anthropic.APIError) {
    return { message: "A IA está instável no momento. Tente novamente em instantes.", retryable: true };
  }
  if (err instanceof Anthropic.APIConnectionError) {
    return { message: "Falha de conexão com a IA. Tente novamente.", retryable: true };
  }
  return { message: "Algo deu errado durante a análise. Tente novamente.", retryable: true };
}
