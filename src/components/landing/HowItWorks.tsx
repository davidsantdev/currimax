import { FileUp, LockKeyhole, ScanSearch, Sparkles } from "lucide-react";
import { Container, SectionHeading } from "@/components/ui/Section";

const steps = [
  {
    icon: FileUp,
    title: "Envie ou crie",
    text: "Mande seu currículo em PDF, Word ou até uma foto. Sem currículo? Responda perguntas guiadas, do seu jeito.",
    tag: "30 segundos",
  },
  {
    icon: ScanSearch,
    title: "A IA analisa tudo",
    text: "Cada linha é lida e cruzada com os estudos sobre o que recrutadores valorizam — em 6 dimensões e dezenas de critérios.",
    tag: "≈ 1 minuto",
  },
  {
    icon: Sparkles,
    title: "Diagnóstico grátis",
    text: "Você recebe seu score de contratação e descobre exatamente quais erros estão te tirando das entrevistas.",
    tag: "Grátis",
  },
  {
    icon: LockKeyhole,
    title: "Desbloqueie o novo currículo",
    text: "Seu currículo reconstruído, otimizado para ATS e pronto para enviar em PDF — gerado na hora.",
    tag: "Pagamento único",
  },
];

export function HowItWorks() {
  return (
    <section id="como-funciona" className="relative scroll-mt-28 py-24 md:py-32">
      <Container>
        <SectionHeading
          eyebrow="Como funciona"
          title={
            <>
              Do currículo comum ao <span className="text-gradient">currículo que chama atenção</span>
            </>
          }
          subtitle="Um processo que nenhuma pessoa conseguiria fazer sozinha em minutos: leitura completa, comparação com pesquisa de mercado e reconstrução linha a linha."
        />

        <ol className="relative mt-16 grid gap-5 md:grid-cols-4">
          <div
            aria-hidden
            className="pointer-events-none absolute left-0 right-0 top-[3.25rem] hidden h-px bg-gradient-to-r from-transparent via-prime-400/40 to-transparent md:block"
          />
          {steps.map((step, i) => (
            <li
              key={step.title}
              className="glass group relative flex flex-col gap-4 rounded-3xl p-6 transition-all duration-500 hover:-translate-y-1 hover:border-prime-400/30 hover:shadow-glow"
            >
              <div className="flex items-center justify-between">
                <span className="relative inline-flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-prime-500/30 to-neon-400/10 ring-1 ring-white/10">
                  <step.icon className="size-6 text-prime-200" />
                  <span className="absolute -right-1.5 -top-1.5 inline-flex size-6 items-center justify-center rounded-full bg-ink-900 text-[0.7rem] font-semibold text-neon-300 ring-1 ring-neon-400/40">
                    {i + 1}
                  </span>
                </span>
                <span className="rounded-full border border-white/10 px-2.5 py-1 text-[0.7rem] font-medium text-slate-400">
                  {step.tag}
                </span>
              </div>
              <h3 className="text-lg font-semibold">{step.title}</h3>
              <p className="text-sm leading-relaxed text-slate-400">{step.text}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
