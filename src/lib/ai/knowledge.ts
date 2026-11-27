import "server-only";
import fs from "node:fs";
import path from "node:path";

/**
 * Base de conhecimento da IA: todos os arquivos `.md` da pasta /knowledge
 * (em ordem alfabética; arquivos que começam com "_" são ignorados).
 * É aqui que entram os estudos da equipe de pesquisa.
 */

interface Knowledge {
  text: string;
  files: string[];
  criteria: number;
  dimensions: number;
}

let cache: Knowledge | null = null;

function knowledgeDir() {
  return path.join(process.cwd(), "knowledge");
}

function countCriteria(markdown: string): { criteria: number; dimensions: number } {
  let inDimension = false;
  let criteria = 0;
  let dimensions = 0;
  for (const line of markdown.split(/\r?\n/)) {
    if (line.startsWith("### ")) {
      inDimension = true;
      dimensions++;
      continue;
    }
    if (line.startsWith("## ") || line.startsWith("# ")) {
      inDimension = false;
      continue;
    }
    if (inDimension && /^- \S/.test(line)) criteria++;
  }
  return { criteria, dimensions };
}

export function loadKnowledge(): Knowledge {
  if (cache && process.env.NODE_ENV === "production") return cache;

  const dir = knowledgeDir();
  let files: string[] = [];
  try {
    files = fs
      .readdirSync(dir)
      .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
      .sort();
  } catch {
    files = [];
  }

  let criteria = 0;
  let dimensions = 0;
  const parts: string[] = [];
  for (const file of files) {
    const raw = fs.readFileSync(path.join(dir, file), "utf8");
    const content = raw.replace(/<!--[\s\S]*?-->/g, "").trim();
    if (!content) continue;
    if (file.includes("rubrica")) {
      const counted = countCriteria(content);
      criteria += counted.criteria;
      dimensions += counted.dimensions;
    }
    parts.push(`<documento nome="${file}">\n${content}\n</documento>`);
  }

  cache = { text: parts.join("\n\n"), files, criteria, dimensions };
  return cache;
}

/** Números usados nos textos do site (ex.: "48 critérios"). */
export function knowledgeFigures() {
  const k = loadKnowledge();
  return { criteria: k.criteria || 48, dimensions: k.dimensions || 6, documents: k.files.length };
}

/** Quantos critérios cada dimensão tem (lê "### Nome (chave)" na rubrica). */
export function criteriaByDimension(): Record<string, number> {
  const dir = knowledgeDir();
  const result: Record<string, number> = {};
  let file: string | undefined;
  try {
    file = fs.readdirSync(dir).find((f) => f.includes("rubrica") && f.endsWith(".md"));
  } catch {
    return result;
  }
  if (!file) return result;
  const content = fs.readFileSync(path.join(dir, file), "utf8").replace(/<!--[\s\S]*?-->/g, "");
  let current: string | null = null;
  for (const line of content.split(/\r?\n/)) {
    const heading = line.match(/^###\s+.*\((\w+)\)\s*$/);
    if (heading) {
      current = heading[1]!;
      result[current] = 0;
      continue;
    }
    if (line.startsWith("## ") || line.startsWith("# ")) current = null;
    else if (current && /^- \S/.test(line)) result[current] = (result[current] ?? 0) + 1;
  }
  return result;
}
