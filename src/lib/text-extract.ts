import "server-only";
import type { ResumeStats } from "@/lib/ai/schemas";

// A Vercel limita o corpo da requisição a ~4,5 MB; imagens são comprimidas no navegador.
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB
export const MAX_TEXT_CHARS = 40_000;
export const MIN_TEXT_CHARS = 120;

export type ImageMediaType = "image/png" | "image/jpeg" | "image/webp";

export type ExtractResult =
  | {
      kind: "text";
      text: string;
      sourceType: ResumeStats["sourceType"];
      pages: number | null;
      machineReadable: boolean;
    }
  | {
      /** Precisa de transcrição visual (PDF escaneado ou foto do currículo). */
      kind: "visual";
      sourceType: "pdf" | "imagem";
      pages: number | null;
      mediaType: "application/pdf" | ImageMediaType;
      base64: string;
    };

export class ExtractError extends Error {
  constructor(
    message: string,
    public code: "too_large" | "unsupported" | "empty" | "too_long" | "corrupted",
  ) {
    super(message);
  }
}

function startsWith(bytes: Uint8Array, signature: number[], offset = 0) {
  return signature.every((b, i) => bytes[offset + i] === b);
}

function detect(bytes: Uint8Array, name: string): "pdf" | "docx" | "png" | "jpeg" | "webp" | "text" | "doc" | null {
  const lower = name.toLowerCase();
  if (startsWith(bytes, [0x25, 0x50, 0x44, 0x46])) return "pdf";
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47])) return "png";
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return "jpeg";
  if (startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) && startsWith(bytes, [0x57, 0x45, 0x42, 0x50], 8)) return "webp";
  if (startsWith(bytes, [0x50, 0x4b, 0x03, 0x04]) && lower.endsWith(".docx")) return "docx";
  if (startsWith(bytes, [0xd0, 0xcf, 0x11, 0xe0])) return "doc";
  if (/\.(txt|md|text|rtf)$/.test(lower)) return "text";
  return null;
}

export function normalizeText(raw: string): string {
  return raw
    .replace(/\r\n?/g, "\n")
    .replace(/ /g, " ")
    .replace(/[​-‍﻿]/g, "")
    .replace(/[^\S\n]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function assertLength(text: string) {
  if (text.length > MAX_TEXT_CHARS) {
    throw new ExtractError(
      "O documento é longo demais para um currículo. Envie apenas o currículo (até ~15 páginas).",
      "too_long",
    );
  }
}

export async function extractFromFile(file: File): Promise<ExtractResult> {
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new ExtractError("Arquivo muito grande. O limite é 4 MB.", "too_large");
  }
  const buffer = new Uint8Array(await file.arrayBuffer());
  if (!buffer.length) throw new ExtractError("O arquivo está vazio.", "empty");
  const type = detect(buffer, file.name);

  switch (type) {
    case "pdf": {
      const { extractText, getDocumentProxy } = await import("unpdf");
      let pages: number | null = null;
      let text = "";
      try {
        const pdf = await getDocumentProxy(new Uint8Array(buffer));
        const res = await extractText(pdf, { mergePages: true });
        pages = res.totalPages;
        text = normalizeText(res.text);
      } catch {
        throw new ExtractError("Não conseguimos abrir este PDF. Ele pode estar corrompido ou protegido por senha.", "corrupted");
      }
      if (text.replace(/\s/g, "").length < MIN_TEXT_CHARS) {
        // PDF sem camada de texto (escaneado/imagem): ATS não lê — transcrevemos com visão.
        return {
          kind: "visual",
          sourceType: "pdf",
          pages,
          mediaType: "application/pdf",
          base64: Buffer.from(buffer).toString("base64"),
        };
      }
      assertLength(text);
      return { kind: "text", text, sourceType: "pdf", pages, machineReadable: true };
    }
    case "docx": {
      const mammoth = (await import("mammoth")).default;
      let text = "";
      try {
        const res = await mammoth.extractRawText({ buffer: Buffer.from(buffer) });
        text = normalizeText(res.value);
      } catch {
        throw new ExtractError("Não conseguimos ler este arquivo do Word. Tente exportar em PDF.", "corrupted");
      }
      if (text.length < MIN_TEXT_CHARS) throw new ExtractError("Não encontramos texto suficiente neste documento.", "empty");
      assertLength(text);
      return { kind: "text", text, sourceType: "docx", pages: null, machineReadable: true };
    }
    case "png":
    case "jpeg":
    case "webp": {
      const mediaType: ImageMediaType = type === "png" ? "image/png" : type === "jpeg" ? "image/jpeg" : "image/webp";
      return {
        kind: "visual",
        sourceType: "imagem",
        pages: 1,
        mediaType,
        base64: Buffer.from(buffer).toString("base64"),
      };
    }
    case "text": {
      const text = normalizeText(new TextDecoder("utf-8").decode(buffer));
      if (text.length < MIN_TEXT_CHARS) throw new ExtractError("O texto enviado é curto demais para uma análise.", "empty");
      assertLength(text);
      return { kind: "text", text, sourceType: "texto", pages: null, machineReadable: true };
    }
    case "doc":
      throw new ExtractError(
        "Arquivos .doc (Word antigo) não são suportados. Salve como .docx ou PDF e envie novamente.",
        "unsupported",
      );
    default:
      throw new ExtractError("Formato não suportado. Envie PDF, DOCX, TXT ou uma foto (PNG/JPG) do currículo.", "unsupported");
  }
}

export function extractFromPastedText(raw: string): ExtractResult {
  const text = normalizeText(raw);
  if (text.length < MIN_TEXT_CHARS) {
    throw new ExtractError("O texto colado é curto demais. Cole o currículo completo.", "empty");
  }
  assertLength(text);
  return { kind: "text", text, sourceType: "texto", pages: null, machineReadable: true };
}
