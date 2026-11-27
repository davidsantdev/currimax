import type { Diagnosis, Resume, ResumeStats } from "@/lib/ai/schemas";

/** O que o navegador pode ver de uma análise (o currículo só após pagamento). */
export interface AnalysisView {
  id: string;
  mode: "upload" | "create";
  status: "analyzing" | "diagnosed" | "failed" | "paid" | "generating" | "generated";
  createdAt: number;
  targetRole: string | null;
  sourceName: string | null;
  stats: ResumeStats | null;
  diagnosis: Diagnosis | null;
  paid: boolean;
  resume: Resume | null;
  demo: boolean;
  error: string | null;
}
