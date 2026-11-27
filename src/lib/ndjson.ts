import "server-only";

/**
 * Cria uma resposta NDJSON (uma linha JSON por evento) cujo trabalho continua
 * mesmo que o cliente feche a conexão — o resultado é salvo no banco e o
 * cliente pode recuperar depois por polling.
 *
 * Retorne `response` e registre `done` com `after()` para manter a função viva.
 */
export function ndjsonStream<E extends { type: string }>(
  run: (emit: (event: E) => void) => Promise<void>,
  opts: { heartbeatMs?: number } = {},
): { response: Response; done: Promise<void> } {
  const encoder = new TextEncoder();
  // `as` evita que o TS estreite para `null` (a atribuição acontece no callback `start`).
  let controller = null as ReadableStreamDefaultController<Uint8Array> | null;
  let closed = false;

  const stream = new ReadableStream<Uint8Array>({
    start(c) {
      controller = c;
    },
    cancel() {
      closed = true;
    },
  });

  const write = (payload: unknown) => {
    if (closed || !controller) return;
    try {
      controller.enqueue(encoder.encode(`${JSON.stringify(payload)}\n`));
    } catch {
      closed = true;
    }
  };

  const heartbeat = setInterval(() => write({ type: "ping" }), opts.heartbeatMs ?? 8000);

  const done = (async () => {
    try {
      await run((event) => write(event));
    } catch (err) {
      console.error("[ndjson] erro não tratado:", err);
      write({ type: "error", message: "Algo deu errado. Tente novamente.", retryable: true });
    } finally {
      clearInterval(heartbeat);
      if (!closed) {
        closed = true;
        try {
          controller?.close();
        } catch {
          /* já fechado */
        }
      }
    }
  })();

  const response = new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store, no-transform",
      "X-Accel-Buffering": "no",
    },
  });

  return { response, done };
}
