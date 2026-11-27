import { AlertOctagon, AlertTriangle, Info, type LucideIcon } from "lucide-react";
import { CATEGORY_META, SEVERITY_META, type Severity } from "@/lib/ai/meta";
import type { Diagnosis } from "@/lib/ai/schemas";

const severityStyle: Record<Severity, { icon: LucideIcon; badge: string; ring: string; dot: string }> = {
  critico: {
    icon: AlertOctagon,
    badge: "bg-danger-400/15 text-red-200 ring-danger-400/40",
    ring: "hover:border-danger-400/30",
    dot: "bg-danger-400",
  },
  alto: {
    icon: AlertTriangle,
    badge: "bg-warn-400/15 text-amber-200 ring-warn-400/40",
    ring: "hover:border-warn-400/30",
    dot: "bg-warn-400",
  },
  medio: {
    icon: Info,
    badge: "bg-prime-400/15 text-prime-200 ring-prime-400/40",
    ring: "hover:border-prime-400/30",
    dot: "bg-prime-300",
  },
};

export function IssueSummary({ diagnosis }: { diagnosis: Diagnosis }) {
  const counts = { critico: 0, alto: 0, medio: 0 } as Record<Severity, number>;
  for (const i of diagnosis.issues) counts[i.severity]++;
  return (
    <div className="flex flex-wrap gap-2">
      {(Object.keys(counts) as Severity[]).map((sev) =>
        counts[sev] ? (
          <span key={sev} className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ring-1 ${severityStyle[sev].badge}`}>
            <span className={`size-1.5 rounded-full ${severityStyle[sev].dot}`} />
            {counts[sev]} {SEVERITY_META[sev].label.toLowerCase()}
            {counts[sev] > 1 ? "s" : ""}
          </span>
        ) : null,
      )}
    </div>
  );
}

export function IssueList({ diagnosis }: { diagnosis: Diagnosis }) {
  return (
    <ol className="space-y-3">
      {diagnosis.issues.map((issue, i) => {
        const style = severityStyle[issue.severity];
        const Icon = style.icon;
        return (
          <li
            key={`${issue.title}-${i}`}
            className={`glass animate-rise rounded-3xl p-5 transition-colors md:p-6 ${style.ring}`}
            style={{ animationDelay: `${300 + i * 70}ms` }}
          >
            <div className="flex items-start gap-4">
              <span className={`mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl ring-1 ${style.badge}`}>
                <Icon className="size-[1.1rem]" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider ring-1 ${style.badge}`}>
                    {SEVERITY_META[issue.severity].label}
                  </span>
                  <span className="text-xs text-slate-500">{CATEGORY_META[issue.category].label}</span>
                </div>
                <h3 className="mt-2 font-sans text-base font-semibold leading-snug tracking-normal text-white md:text-[1.05rem]">{issue.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{issue.detail}</p>
                {issue.evidence ? (
                  <p className="mt-3 rounded-xl border border-white/[0.06] bg-ink-950/60 px-3.5 py-2.5 font-mono text-xs leading-relaxed text-slate-300">
                    <span className="mr-2 text-slate-600">no seu currículo:</span>
                    <span className="underline decoration-danger-400/70 decoration-wavy underline-offset-4">“{issue.evidence}”</span>
                  </p>
                ) : null}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
