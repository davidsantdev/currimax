import { BorderStyle, Document, Packer, Paragraph, TabStopType, TextRun } from "docx";
import { RESUME_SECTIONS, RESUME_SECTION_LABEL, type ResumeSection } from "@/lib/ai/meta";
import type { Resume } from "@/lib/ai/schemas";

/*
 * Versão Word (.docx) do currículo — coluna única, fonte padrão, bullets reais
 * do Word e sem tabelas: fácil de editar e compatível com sistemas ATS.
 */

const ACCENT = "3730A3";
const MUTED = "4B5563";
const A4_WIDTH = 11906; // twips
const MARGIN_X = 1000;
const MARGIN_Y = 800;
const RIGHT_TAB = A4_WIDTH - MARGIN_X * 2;

function heading(section: ResumeSection) {
  return new Paragraph({
    spacing: { before: 260, after: 100 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "D1D5DB", space: 2 } },
    children: [new TextRun({ text: RESUME_SECTION_LABEL[section].toUpperCase(), bold: true, color: ACCENT, size: 21 })],
  });
}

function bullet(text: string) {
  return new Paragraph({ bullet: { level: 0 }, spacing: { after: 40 }, children: [new TextRun({ text })] });
}

function lineWithDates(left: TextRun[], dates: string) {
  return new Paragraph({
    tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB }],
    spacing: { before: 80, after: 40 },
    children: [...left, ...(dates ? [new TextRun({ text: `\t${dates}`, color: MUTED, size: 19 })] : [])],
  });
}

function has(r: Resume, s: ResumeSection): boolean {
  switch (s) {
    case "summary":
      return !!r.summary;
    case "experience":
      return r.experience.length > 0;
    case "education":
      return r.education.length > 0;
    case "skills":
      return r.skills.length > 0;
    case "languages":
      return r.languages.length > 0;
    case "certifications":
      return r.certifications.length > 0;
    case "projects":
      return r.projects.length > 0;
    case "additional":
      return r.additional.length > 0;
  }
}

export async function resumeToDocxBlob(r: Resume): Promise<Blob> {
  const children: Paragraph[] = [];
  children.push(new Paragraph({ spacing: { after: 40 }, children: [new TextRun({ text: r.full_name, bold: true, size: 40 })] }));
  if (r.headline) children.push(new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: r.headline, color: ACCENT, size: 23 })] }));
  const contact = [r.contact.email, r.contact.phone, r.contact.location, r.contact.linkedin, r.contact.website].filter(Boolean) as string[];
  if (contact.length) children.push(new Paragraph({ children: [new TextRun({ text: contact.join("  ·  "), color: MUTED, size: 19 })] }));

  const order = (r.section_order?.length ? r.section_order : [...RESUME_SECTIONS]).filter((s) => has(r, s));
  for (const section of order) {
    children.push(heading(section));
    switch (section) {
      case "summary":
        children.push(new Paragraph({ children: [new TextRun({ text: r.summary })] }));
        break;
      case "experience":
        for (const e of r.experience) {
          children.push(
            lineWithDates(
              [
                new TextRun({ text: e.role, bold: true }),
                new TextRun({ text: `  —  ${e.company}${e.location ? ` · ${e.location}` : ""}`, color: MUTED }),
              ],
              [e.start, e.end].filter(Boolean).join(" – "),
            ),
          );
          for (const b of e.bullets) children.push(bullet(b));
        }
        break;
      case "education":
        for (const ed of r.education) {
          children.push(
            lineWithDates([new TextRun({ text: ed.degree, bold: true }), new TextRun({ text: `  —  ${ed.institution}`, color: MUTED })], ed.period ?? ""),
          );
          if (ed.details) children.push(new Paragraph({ children: [new TextRun({ text: ed.details, color: MUTED })] }));
        }
        break;
      case "skills":
        for (const g of r.skills) {
          children.push(
            new Paragraph({ spacing: { after: 40 }, children: [new TextRun({ text: `${g.group}: `, bold: true }), new TextRun({ text: g.items.join(", ") })] }),
          );
        }
        break;
      case "languages":
        children.push(new Paragraph({ children: [new TextRun({ text: r.languages.map((l) => `${l.language} — ${l.level}`).join("   ·   ") })] }));
        break;
      case "certifications":
        for (const c of r.certifications) children.push(bullet(`${c.name}${c.issuer ? ` — ${c.issuer}` : ""}${c.year ? ` (${c.year})` : ""}`));
        break;
      case "projects":
        for (const p of r.projects) {
          children.push(
            new Paragraph({
              spacing: { before: 60 },
              children: [new TextRun({ text: p.name, bold: true }), ...(p.link ? [new TextRun({ text: `  ·  ${p.link}`, color: MUTED })] : [])],
            }),
          );
          children.push(new Paragraph({ children: [new TextRun({ text: p.description })] }));
        }
        break;
      case "additional":
        for (const a of r.additional) children.push(bullet(a));
        break;
    }
  }

  const doc = new Document({
    creator: "Currículo Prime",
    title: `Currículo — ${r.full_name}`,
    description: r.headline,
    styles: { default: { document: { run: { font: "Calibri", size: 21 }, paragraph: { spacing: { line: 276 } } } } },
    sections: [
      {
        properties: { page: { size: { width: A4_WIDTH, height: 16838 }, margin: { top: MARGIN_Y, bottom: MARGIN_Y, left: MARGIN_X, right: MARGIN_X } } },
        children,
      },
    ],
  });
  return Packer.toBlob(doc);
}
