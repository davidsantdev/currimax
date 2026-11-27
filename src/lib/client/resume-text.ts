import { RESUME_SECTIONS, RESUME_SECTION_LABEL } from "@/lib/ai/meta";
import type { Resume } from "@/lib/ai/schemas";

/** Versão em texto puro — para colar em formulários de vagas. */
export function resumeToText(r: Resume): string {
  const out: string[] = [];
  out.push(r.full_name.toUpperCase());
  if (r.headline) out.push(r.headline);
  const contact = [r.contact.email, r.contact.phone, r.contact.location, r.contact.linkedin, r.contact.website].filter(Boolean);
  if (contact.length) out.push(contact.join(" | "));

  const order = r.section_order?.length ? r.section_order : [...RESUME_SECTIONS];
  for (const section of order) {
    const block: string[] = [];
    switch (section) {
      case "summary":
        if (r.summary) block.push(r.summary);
        break;
      case "experience":
        for (const e of r.experience) {
          block.push(`${e.role} — ${e.company}${e.location ? ` (${e.location})` : ""} | ${[e.start, e.end].filter(Boolean).join(" – ")}`);
          for (const b of e.bullets) block.push(`• ${b}`);
          block.push("");
        }
        break;
      case "education":
        for (const e of r.education) {
          block.push(`${e.degree} — ${e.institution}${e.period ? ` | ${e.period}` : ""}`);
          if (e.details) block.push(e.details);
        }
        break;
      case "skills":
        for (const g of r.skills) block.push(`${g.group}: ${g.items.join(", ")}`);
        break;
      case "languages":
        if (r.languages.length) block.push(r.languages.map((l) => `${l.language} — ${l.level}`).join(" | "));
        break;
      case "certifications":
        for (const c of r.certifications) block.push(`• ${c.name}${c.issuer ? ` — ${c.issuer}` : ""}${c.year ? ` (${c.year})` : ""}`);
        break;
      case "projects":
        for (const p of r.projects) {
          block.push(`${p.name}${p.link ? ` — ${p.link}` : ""}`);
          block.push(p.description);
        }
        break;
      case "additional":
        for (const a of r.additional) block.push(`• ${a}`);
        break;
    }
    const content = block.join("\n").trim();
    if (content) out.push(`\n${RESUME_SECTION_LABEL[section].toUpperCase()}\n${content}`);
  }
  return out.join("\n").trim();
}

/** Conta marcadores [X] nos textos do currículo (só em valores de texto, não na estrutura). */
export function countPlaceholders(r: Resume): number {
  const strings: string[] = [];
  const walk = (value: unknown) => {
    if (typeof value === "string") strings.push(value);
    else if (Array.isArray(value)) value.forEach(walk);
    else if (value && typeof value === "object") Object.values(value).forEach(walk);
  };
  walk({ ...r, improvements: [], fill_in: [], linkedin: null, section_order: [] });
  return strings.reduce((n, s) => n + (s.match(/\[[^\]]{1,60}\]/g) ?? []).length, 0);
}

export function fileSafeName(name: string): string {
  return (
    name
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^A-Za-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "curriculo"
  );
}
