/**
 * Teste rápido da IA real (diagnóstico + reconstrução) direto no terminal.
 *
 *   npm run test:ai                      # usa um currículo de exemplo
 *   npm run test:ai -- meu-curriculo.pdf # usa um arquivo seu (PDF, DOCX ou TXT)
 *
 * Requer ANTHROPIC_API_KEY no .env.local. Cada execução consome créditos da API.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

const SAMPLE = `Ana Paula Ribeiro
São Paulo/SP · (11) 98888-7777 · ana.ribeiro@email.com

Objetivo
Atuar na área de marketing e crescer profissionalmente.

Experiência
Agência Exemplo — Assistente de Marketing (02/2022 – atual)
- Responsável pelas redes sociais dos clientes
- Fazia relatórios mensais de resultados
- Auxiliava na criação de campanhas no Google Ads

Loja Exemplo — Vendedora (2019 – 2022)
- Atendimento ao cliente
- Organização da vitrine

Formação
Publicidade e Propaganda — Universidade Exemplo (2018 – 2022)

Habilidades
Canva, Pacote Office, comunicativa, proativa`;

async function main() {
  const { aiMode } = await import("@/lib/ai/client");
  if (aiMode() !== "live") {
    console.error("✖ ANTHROPIC_API_KEY não encontrada. Adicione ao .env.local e rode novamente.");
    process.exit(1);
  }
  const { extractFromFile, extractFromPastedText } = await import("@/lib/text-extract");
  const { computeResumeStats } = await import("@/lib/resume-stats");
  const { diagnoseWithAI } = await import("@/lib/ai/diagnose");
  const { generateWithAI } = await import("@/lib/ai/generate");
  const { resumeToText } = await import("@/lib/client/resume-text");

  const fileArg = process.argv[2];
  let extracted;
  if (fileArg) {
    const buffer = readFileSync(fileArg);
    extracted = await extractFromFile(new File([buffer], path.basename(fileArg)));
  } else {
    extracted = extractFromPastedText(SAMPLE);
  }
  if (extracted.kind !== "text") {
    console.error("✖ Este script não faz transcrição visual. Use um PDF com texto, DOCX ou TXT.");
    process.exit(1);
  }

  const stats = computeResumeStats(extracted.text, {
    sourceType: extracted.sourceType,
    machineReadable: true,
    pages: extracted.pages,
  });
  const material = { mode: "upload" as const, text: extracted.text, targetRole: process.env.TEST_TARGET_ROLE ?? null, jobDescription: null, stats };

  console.log("▶ Diagnóstico…");
  let t = Date.now();
  const diagnosis = await diagnoseWithAI(material, (e) => {
    if (e.type === "issue") console.log(`   ✖ [${e.severity}] ${e.title}`);
    if (e.type === "milestone") console.log(`   › ${e.key}`);
  });
  console.log(`✔ Diagnóstico em ${((Date.now() - t) / 1000).toFixed(1)}s — score ${diagnosis.overall_score}/100 → potencial ${diagnosis.potential_score}`);
  console.log(`  Veredito: ${diagnosis.verdict}`);
  console.log(`  Palavras-chave que faltam: ${diagnosis.missing_keywords.join(", ")}`);

  console.log("\n▶ Reconstrução…");
  t = Date.now();
  let chars = 0;
  const resume = await generateWithAI(material, diagnosis, (e) => {
    if (e.type === "delta") chars += e.text.length;
    if (e.type === "stage") console.log(`   › ${e.stage}`);
  });
  console.log(`✔ Currículo gerado em ${((Date.now() - t) / 1000).toFixed(1)}s (${chars} caracteres de JSON)\n`);
  console.log(resumeToText(resume));
  console.log("\nMelhorias:");
  for (const imp of resume.improvements) console.log(` • ${imp.title}: ${imp.description}`);
}

main().catch((err) => {
  console.error("✖ Falhou:", err);
  process.exit(1);
});
