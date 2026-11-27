import "server-only";
import { Marked } from "marked";

/** Markdown → HTML (somente conteúdo próprio do site, renderizado no servidor). */
const md = new Marked({ gfm: true, breaks: false });

md.use({
  renderer: {
    link({ href, title, tokens }) {
      const text = this.parser.parseInline(tokens);
      const external = /^https?:\/\//.test(href);
      const t = title ? ` title="${title}"` : "";
      return external
        ? `<a href="${href}"${t} target="_blank" rel="noopener noreferrer">${text}</a>`
        : `<a href="${href}"${t}>${text}</a>`;
    },
    heading({ tokens, depth }) {
      const text = this.parser.parseInline(tokens);
      const id = text
        .replace(/<[^>]+>/g, "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
      return `<h${depth} id="${id}">${text}</h${depth}>`;
    },
  },
});

export function renderMarkdown(source: string): string {
  return md.parse(source.trim(), { async: false }) as string;
}

/** Extrai os títulos H2 para o sumário do artigo. */
export function headings(source: string): Array<{ id: string; text: string }> {
  return source
    .split("\n")
    .filter((l) => l.startsWith("## "))
    .map((l) => {
      const text = l.replace(/^##\s+/, "").replace(/\*\*/g, "").trim();
      const id = text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
      return { id, text };
    });
}
