import { Document, Font, Link, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { RESUME_SECTIONS, RESUME_SECTION_LABEL, type ResumeSection } from "@/lib/ai/meta";
import type { Resume } from "@/lib/ai/schemas";

/*
 * PDF do currículo — texto real e selecionável (compatível com ATS), coluna única,
 * fontes padrão (Helvetica), sem tabelas/imagens.
 */

// Sem hifenização automática (as regras padrão são do inglês).
Font.registerHyphenationCallback((word) => [word]);

const WIN_ANSI_EXTRA = "€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ";

/** As fontes padrão do PDF usam WinAnsi: trocamos caracteres fora desse conjunto. */
export function pdfSafe(text: string | null | undefined): string {
  if (!text) return "";
  return text
    .replace(/[→⇒➜➔]/g, "->")
    .replace(/[←]/g, "<-")
    .replace(/[✓✔☑]/g, "")
    .replace(/[•●▪◦■]/g, "•")
    .replace(/[   ]/g, " ")
    .split("")
    .filter((ch) => {
      const code = ch.charCodeAt(0);
      return code === 10 || (code >= 32 && code <= 126) || (code >= 160 && code <= 255) || WIN_ANSI_EXTRA.includes(ch);
    })
    .join("");
}

const INK = "#111827";
const MUTED = "#4b5563";
const ACCENT = "#3730a3";

const s = StyleSheet.create({
  page: { paddingTop: 38, paddingBottom: 40, paddingHorizontal: 44, fontFamily: "Helvetica", fontSize: 10, color: "#1f2937", lineHeight: 1.45 },
  name: { fontFamily: "Helvetica-Bold", fontSize: 21, color: INK, lineHeight: 1.15 },
  headline: { marginTop: 3, fontSize: 11, color: ACCENT },
  contact: { marginTop: 5, fontSize: 9, color: MUTED },
  sectionTitle: {
    marginTop: 14,
    marginBottom: 6,
    paddingBottom: 3,
    borderBottomWidth: 0.8,
    borderBottomColor: "#d1d5db",
    // Sem letterSpacing: espaçamento entre letras faz leitores de PDF/ATS lerem "R E S U M O".
    fontFamily: "Helvetica-Bold",
    fontSize: 10,
    color: ACCENT,
    textTransform: "uppercase",
  },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  strong: { fontFamily: "Helvetica-Bold", color: INK },
  muted: { color: MUTED },
  dates: { fontSize: 9, color: MUTED, marginLeft: 12 },
  bulletRow: { flexDirection: "row", marginTop: 2.2, paddingLeft: 2 },
  bullet: { width: 10, color: MUTED },
  bulletText: { flex: 1 },
  block: { marginBottom: 7 },
});

function Bullet({ children }: { children: string }) {
  return (
    <View style={s.bulletRow} wrap={false}>
      <Text style={s.bullet}>•</Text>
      <Text style={s.bulletText}>{pdfSafe(children)}</Text>
    </View>
  );
}

function has(resume: Resume, section: ResumeSection): boolean {
  switch (section) {
    case "summary":
      return !!resume.summary;
    case "experience":
      return resume.experience.length > 0;
    case "education":
      return resume.education.length > 0;
    case "skills":
      return resume.skills.length > 0;
    case "languages":
      return resume.languages.length > 0;
    case "certifications":
      return resume.certifications.length > 0;
    case "projects":
      return resume.projects.length > 0;
    case "additional":
      return resume.additional.length > 0;
  }
}

export function ResumePdfDocument({ resume }: { resume: Resume }) {
  const order = (resume.section_order?.length ? resume.section_order : [...RESUME_SECTIONS]).filter((sec) => has(resume, sec));
  const contact = [resume.contact.email, resume.contact.phone, resume.contact.location, resume.contact.linkedin, resume.contact.website]
    .filter(Boolean)
    .map((c) => pdfSafe(c));

  return (
    <Document title={`Currículo — ${pdfSafe(resume.full_name)}`} author={pdfSafe(resume.full_name)} subject={pdfSafe(resume.headline)} language="pt-BR" creator="Currículo Prime" producer="Currículo Prime">
      <Page size="A4" style={s.page}>
        <View>
          <Text style={s.name}>{pdfSafe(resume.full_name)}</Text>
          {resume.headline ? <Text style={s.headline}>{pdfSafe(resume.headline)}</Text> : null}
          {contact.length ? <Text style={s.contact}>{contact.join("  ·  ")}</Text> : null}
        </View>

        {order.map((section) => (
          <View key={section}>
            <Text style={s.sectionTitle}>{RESUME_SECTION_LABEL[section]}</Text>

            {section === "summary" ? <Text>{pdfSafe(resume.summary)}</Text> : null}

            {section === "experience"
              ? resume.experience.map((exp, i) => (
                  <View key={i} style={s.block}>
                    <View style={s.row} wrap={false}>
                      <Text style={{ flex: 1 }}>
                        <Text style={s.strong}>{pdfSafe(exp.role)}</Text>
                        <Text style={s.muted}>{`  —  ${pdfSafe(exp.company)}${exp.location ? ` · ${pdfSafe(exp.location)}` : ""}`}</Text>
                      </Text>
                      <Text style={s.dates}>{pdfSafe([exp.start, exp.end].filter(Boolean).join(" – "))}</Text>
                    </View>
                    {exp.bullets.map((b, j) => (
                      <Bullet key={j}>{b}</Bullet>
                    ))}
                  </View>
                ))
              : null}

            {section === "education"
              ? resume.education.map((ed, i) => (
                  <View key={i} style={s.block} wrap={false}>
                    <View style={s.row}>
                      <Text style={{ flex: 1 }}>
                        <Text style={s.strong}>{pdfSafe(ed.degree)}</Text>
                        <Text style={s.muted}>{`  —  ${pdfSafe(ed.institution)}`}</Text>
                      </Text>
                      {ed.period ? <Text style={s.dates}>{pdfSafe(ed.period)}</Text> : null}
                    </View>
                    {ed.details ? <Text style={s.muted}>{pdfSafe(ed.details)}</Text> : null}
                  </View>
                ))
              : null}

            {section === "skills"
              ? resume.skills.map((g, i) => (
                  <Text key={i} style={{ marginBottom: 2 }}>
                    <Text style={s.strong}>{`${pdfSafe(g.group)}: `}</Text>
                    {pdfSafe(g.items.join(", "))}
                  </Text>
                ))
              : null}

            {section === "languages" ? (
              <Text>{resume.languages.map((l) => `${pdfSafe(l.language)} — ${pdfSafe(l.level)}`).join("   ·   ")}</Text>
            ) : null}

            {section === "certifications"
              ? resume.certifications.map((c, i) => (
                  <Bullet key={i}>{`${c.name}${c.issuer ? ` — ${c.issuer}` : ""}${c.year ? ` (${c.year})` : ""}`}</Bullet>
                ))
              : null}

            {section === "projects"
              ? resume.projects.map((p, i) => (
                  <View key={i} style={s.block} wrap={false}>
                    <Text>
                      <Text style={s.strong}>{pdfSafe(p.name)}</Text>
                      {p.link ? (
                        <Link src={p.link.startsWith("http") ? p.link : `https://${p.link}`} style={s.muted}>
                          {`  ·  ${pdfSafe(p.link)}`}
                        </Link>
                      ) : null}
                    </Text>
                    <Text>{pdfSafe(p.description)}</Text>
                  </View>
                ))
              : null}

            {section === "additional" ? resume.additional.map((a, i) => <Bullet key={i}>{a}</Bullet>) : null}
          </View>
        ))}
      </Page>
    </Document>
  );
}
