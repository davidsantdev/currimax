import "server-only";
import type { AnalysisRecord } from "@/lib/db";
import type { AnalysisView } from "@/lib/view-types";

export function toView(record: AnalysisRecord): AnalysisView {
  const paid = record.paidAt !== null;
  return {
    id: record.id,
    mode: record.mode,
    status: record.status,
    createdAt: record.createdAt,
    targetRole: record.targetRole,
    sourceName: record.sourceName,
    stats: record.stats,
    diagnosis: record.diagnosis,
    paid,
    // Paywall no servidor: o conteúdo do currículo nunca sai antes do pagamento.
    resume: paid ? record.resume : null,
    demo: record.demo,
    error: record.status === "failed" ? "A análise não foi concluída." : null,
  };
}
