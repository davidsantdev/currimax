import type { Metadata } from "next";
import { BookOpenCheck, Eye, FileSearch, Lock, Scale, ShieldCheck, Sparkles, Users } from "lucide-react";
import { FinalCta } from "@/components/landing/FinalCta";
import { JsonLd } from "@/components/seo/JsonLd";
import { Container, Eyebrow, SectionHeading } from "@/components/ui/Section";
import { criteriaByDimension, knowledgeFigures } from "@/lib/ai/knowledge";
import { CATEGORY_KEYS, CATEGORY_META } from "@/lib/ai/meta";
import { breadcrumbJsonLd } from "@/lib/seo";
import { absoluteUrl, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Metodologia e pesquisa — como a IA avalia seu currículo",
  description: `Conheça a metodologia do ${site.name}: múltiplos estudos sobre o mercado de trabalho e sobre o que as pessoas que contratam gostam de ler, conduzidos por cerca de ${site.research.researchers} pesquisadores da área.`,
  alternates: { canonical: "/metodologia" },
  openGraph: { title: `Metodologia ${site.name}`, url: "/metodologia" },
};

export default function MethodologyPage() {
  const { criteria } = knowledgeFigures();
  const perDimension = criteriaByDimension();

  const steps = [
    {
      icon: FileSearch,
      title: "Leitura como um sistema de triagem",
      text: "Extraímos o texto do seu arquivo exatamente como um ATS faria. Se a máquina não consegue ler, isso já vira um problema crítico no diagnóstico.",
    },
    {
      icon: Eye,
      title: "Leitura como quem contrata",
      text: "A IA avalia o que um recrutador vê nos primeiros segundos: cargo-alvo, resultados, palavras-chave, clareza e posicionamento.",
    },
    {
      icon: Scale,
      title: "Rubrica com pesos definidos",
      text: `Cada uma das 6 dimensões tem peso e critérios objetivos — ${criteria} no total. O score final é uma média ponderada, sempre calculada da mesma forma.`,
    },
    {
      icon: Sparkles,
      title: "Reconstrução fiel à sua história",
      text: "Na reescrita, a IA corrige cada problema apontado, aplica as palavras-chave da sua área e transforma tarefas em conquistas — sem inventar nada.",
    },
  ];

  const principles = [
    { icon: ShieldCheck, title: "Verdade acima de tudo", text: "A IA nunca inventa empresas, cargos, datas, formações ou números. Quando um dado falta, ela marca [X] para você completar." },
    { icon: Lock, title: "Privacidade por padrão", text: "Seus dados servem só para a sua análise. Você exclui tudo com um clique, e análises não pagas são apagadas automaticamente." },
    { icon: BookOpenCheck, title: "Base em evidências", text: "Os critérios nascem de estudos — não de opinião. Quando a pesquisa evolui, a metodologia é atualizada." },
  ];

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Início", path: "/" },
            { name: "Metodologia", path: "/metodologia" },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "AboutPage",
            name: `Metodologia ${site.name}`,
            url: absoluteUrl("/metodologia"),
            inLanguage: site.language,
            about: "Metodologia de avaliação de currículos baseada em estudos de mercado e de recrutamento",
          },
        ]}
      />
      <section className="relative overflow-hidden pb-20 pt-32 md:pt-40">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute left-1/2 top-0 h-[34rem] w-[64rem] -translate-x-1/2 rounded-full bg-prime-500/15 blur-[140px]" />
          <div className="absolute inset-0 bg-grid opacity-25 mask-radial" />
        </div>
        <Container className="flex flex-col items-center text-center">
          <Eyebrow>A pesquisa por trás da IA</Eyebrow>
          <h1 className="mt-6 max-w-4xl text-4xl font-semibold leading-[1.06] md:text-6xl">
            Construída por <span className="text-gradient">{site.research.researchers} pesquisadores</span>. Aplicada em cada linha do seu
            currículo.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-400 md:text-lg">
            O currículo é analisado com base em múltiplos estudos sobre o mercado de trabalho e sobre o que as pessoas que contratam
            gostam de ler. Esses estudos foram conduzidos por uma equipe de cerca de {site.research.researchers} pesquisadores da área
            e transformados em uma metodologia objetiva, que treina a nossa IA.
          </p>
          <dl className="mt-12 grid w-full max-w-3xl grid-cols-3 gap-4">
            {[
              { k: String(site.research.researchers), v: "pesquisadores" },
              { k: String(criteria), v: "critérios" },
              { k: "6", v: "dimensões" },
            ].map((s) => (
              <div key={s.v} className="glass rounded-3xl px-4 py-6">
                <dt className="sr-only">{s.v}</dt>
                <dd>
                  <span className="block font-display text-4xl font-semibold text-gradient md:text-5xl">{s.k}</span>
                  <span className="mt-1 block text-sm text-slate-400">{s.v}</span>
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <section className="py-20">
        <Container>
          <SectionHeading
            eyebrow={
              <span className="inline-flex items-center gap-1.5">
                <Users className="size-3.5" /> O que os estudos investigam
              </span>
            }
            title="Três perguntas que decidem uma contratação"
          />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              { t: "O que o mercado pede?", d: "Quais competências, ferramentas, termos e formatos as vagas exigem em cada área e nível de carreira." },
              { t: "Como quem contrata lê?", d: "O que prende a atenção de recrutadores e gestores, o que gera confiança e o que faz um currículo ser descartado." },
              { t: "Como as máquinas filtram?", d: "Como os sistemas de recrutamento (ATS) leem, interpretam e ranqueiam candidatos antes de qualquer pessoa." },
            ].map((x, i) => (
              <div key={x.t} className="glass rounded-3xl p-7">
                <span className="font-display text-5xl font-semibold text-white/10">0{i + 1}</span>
                <h2 className="mt-3 text-xl font-semibold">{x.t}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{x.d}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-20">
        <Container>
          <SectionHeading eyebrow="A rubrica" title="Seis dimensões, pesos definidos" subtitle="O score de contratação é a média ponderada destas dimensões." />
          <div className="mx-auto mt-12 max-w-4xl overflow-hidden rounded-3xl border border-white/10">
            <table className="w-full text-left text-sm">
              <thead className="bg-white/[0.04] text-slate-300">
                <tr>
                  <th className="px-5 py-4 font-semibold">Dimensão</th>
                  <th className="hidden px-5 py-4 font-semibold md:table-cell">O que mede</th>
                  <th className="px-5 py-4 text-right font-semibold">Critérios</th>
                  <th className="px-5 py-4 text-right font-semibold">Peso</th>
                </tr>
              </thead>
              <tbody>
                {CATEGORY_KEYS.map((key) => (
                  <tr key={key} className="border-t border-white/[0.06]">
                    <td className="px-5 py-4 font-medium text-white">{CATEGORY_META[key].label}</td>
                    <td className="hidden px-5 py-4 text-slate-400 md:table-cell">{CATEGORY_META[key].description}</td>
                    <td className="px-5 py-4 text-right tabular-nums text-slate-300">{perDimension[key] ?? "—"}</td>
                    <td className="px-5 py-4 text-right tabular-nums text-neon-300">{Math.round(CATEGORY_META[key].weight * 100)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Container>
      </section>

      <section className="py-20">
        <Container>
          <SectionHeading eyebrow="O processo" title="Do arquivo ao currículo reconstruído" />
          <ol className="mx-auto mt-12 grid max-w-5xl gap-5 md:grid-cols-2">
            {steps.map((s, i) => (
              <li key={s.title} className="glass flex gap-5 rounded-3xl p-6">
                <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-prime-500/30 to-neon-400/10 ring-1 ring-white/10">
                  <s.icon className="size-5 text-prime-200" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Etapa {i + 1}</p>
                  <h3 className="mt-1 font-sans text-lg font-semibold tracking-normal">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="py-20">
        <Container>
          <SectionHeading eyebrow="Compromissos" title="Os princípios que a IA nunca quebra" />
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {principles.map((p) => (
              <div key={p.title} className="glass rounded-3xl p-7">
                <p.icon className="size-6 text-aqua-300" />
                <h3 className="mt-4 font-sans text-lg font-semibold tracking-normal">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{p.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <FinalCta title="Veja a metodologia aplicada no seu currículo." />
    </>
  );
}
