import { Container } from "@/components/ui/Section";
import { site } from "@/lib/site";

export function ResearchStats({ criteria }: { criteria: number }) {
  const stats = [
    { value: String(site.research.researchers), label: "pesquisadores da área", detail: "por trás dos estudos que treinam a IA" },
    { value: String(criteria), label: "critérios de avaliação", detail: "aplicados linha a linha no seu currículo" },
    { value: "6", label: "dimensões do score", detail: "de ATS a posicionamento profissional" },
    { value: "0", label: "fatos inventados", detail: "a IA valoriza só o que você realmente fez" },
  ];
  return (
    <section aria-label="A pesquisa em números" className="relative py-10">
      <Container>
        <div className="glass grid grid-cols-2 overflow-hidden rounded-3xl md:grid-cols-4">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className={`relative flex flex-col gap-1 p-6 md:p-8 ${i % 2 === 1 ? "border-l border-white/[0.06]" : ""} ${
                i >= 2 ? "border-t border-white/[0.06] md:border-t-0" : ""
              } ${i === 2 ? "md:border-l" : ""}`}
            >
              <span className="font-display text-4xl font-semibold tracking-tight text-white md:text-5xl">
                <span className="text-gradient">{s.value}</span>
              </span>
              <span className="mt-1 text-sm font-medium text-slate-200">{s.label}</span>
              <span className="text-xs leading-relaxed text-slate-500">{s.detail}</span>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
