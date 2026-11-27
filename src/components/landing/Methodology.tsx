import { ArrowRight, BarChart3, Eye, Filter } from "lucide-react";
import Link from "next/link";
import { Container, Eyebrow } from "@/components/ui/Section";
import { site } from "@/lib/site";

const pillars = [
  {
    icon: BarChart3,
    title: "Estudos de mercado",
    text: "O que as vagas realmente pedem em cada área e nível: competências, ferramentas, termos e formatos.",
  },
  {
    icon: Eye,
    title: "Como quem contrata lê",
    text: "O que prende — e o que derruba — a atenção de recrutadores e gestores nos primeiros segundos de leitura.",
  },
  {
    icon: Filter,
    title: "Triagem automática",
    text: "Como os sistemas de recrutamento (ATS) leem, classificam e filtram currículos antes de um humano ver.",
  },
];

export function Methodology() {
  return (
    <section id="pesquisa" className="relative scroll-mt-28 py-24 md:py-32">
      <Container>
        <div className="glass-strong relative overflow-hidden rounded-[2.5rem] p-8 md:p-14">
          <div aria-hidden className="pointer-events-none absolute -left-40 -top-40 size-[30rem] rounded-full bg-prime-500/20 blur-[120px]" />
          <div aria-hidden className="pointer-events-none absolute -bottom-48 -right-32 size-[28rem] rounded-full bg-neon-400/10 blur-[120px]" />

          <div className="relative grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-center">
            <div className="flex flex-col items-start gap-6">
              <Eyebrow>A pesquisa por trás da IA</Eyebrow>
              <h2 className="text-3xl font-semibold leading-[1.1] md:text-5xl">
                Não é opinião. <span className="text-gradient">É pesquisa.</span>
              </h2>
              <p className="text-base leading-relaxed text-slate-300 md:text-lg">
                Seu currículo é analisado com base em <strong className="text-white">múltiplos estudos sobre o mercado</strong> e
                sobre <strong className="text-white">o que as pessoas que contratam gostam de ler</strong>. Por trás desses
                estudos está uma equipe de cerca de{" "}
                <strong className="text-white">{site.research.researchers} pesquisadores da área</strong>, que transformou
                evidências em critérios objetivos.
              </p>
              <p className="text-sm leading-relaxed text-slate-400">
                A IA aplica essa metodologia em cada linha — algo que levaria horas para um especialista e que nenhuma pessoa
                conseguiria fazer sozinha com o mesmo rigor.
              </p>
              <Link
                href="/metodologia"
                className="group inline-flex items-center gap-2 text-sm font-semibold text-neon-300 hover:text-white"
              >
                Conheça a metodologia
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>

            <div className="relative flex flex-col gap-4">
              <div className="relative flex items-center gap-5 rounded-3xl border border-white/10 bg-ink-950/50 p-6">
                <span className="font-display text-6xl font-semibold leading-none text-gradient md:text-7xl">
                  {site.research.researchers}
                </span>
                <span className="text-sm leading-snug text-slate-300">
                  pesquisadores
                  <br />
                  <span className="text-slate-500">em recrutamento, carreira e mercado de trabalho</span>
                </span>
              </div>
              {pillars.map((p) => (
                <div key={p.title} className="flex gap-4 rounded-3xl border border-white/[0.07] bg-white/[0.025] p-5">
                  <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-prime-500/30 to-neon-400/10 ring-1 ring-white/10">
                    <p.icon className="size-5 text-prime-200" />
                  </span>
                  <div>
                    <h3 className="font-sans text-base font-semibold tracking-normal">{p.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-400">{p.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
