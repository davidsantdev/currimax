/** Lê uma resposta NDJSON (uma linha JSON por evento) no navegador. */
export async function readNdjson<T>(res: Response, onEvent: (event: T) => void, signal?: AbortSignal): Promise<void> {
  if (!res.body) return;
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  const flushLine = (line: string) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      onEvent(JSON.parse(trimmed) as T);
    } catch {
      /* linha incompleta/inválida: ignora */
    }
  };
  try {
    for (;;) {
      if (signal?.aborted) break;
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let index = buffer.indexOf("\n");
      while (index >= 0) {
        flushLine(buffer.slice(0, index));
        buffer = buffer.slice(index + 1);
        index = buffer.indexOf("\n");
      }
    }
    buffer += decoder.decode();
    flushLine(buffer);
  } finally {
    reader.releaseLock();
  }
}

/** Mensagem de erro de uma resposta JSON não-OK. */
export async function errorMessage(res: Response, fallback = "Algo deu errado. Tente novamente."): Promise<string> {
  try {
    const data = (await res.json()) as { error?: string };
    return data.error || fallback;
  } catch {
    return fallback;
  }
}
