import type { Metadata } from "next";
import { Gauge, ListChecks, ScanText, WandSparkles } from "lucide-react";
import { UploadForm } from "@/components/analyzer/UploadForm";
import { Faq } from "@/components/landing/Faq";
import { FinalCta } from "@/components/landing/FinalCta";
import { JsonLd } from "@/components/seo/JsonLd";
import { Container, Eyebrow, SectionHeading } from "@/components/ui/Section";
import { knowledgeFigures } from "@/lib/ai/knowledge";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/seo";
import { formatPrice, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Análise de currículo grátis com IA — descubra seu score",
  description: `Envie seu currículo e receba em cerca de 1 minuto um diagnóstico gratuito: score de contratação, nota em 6 dimensões e os erros que estão te eliminando. Baseado em estudos de ${site.research.researchers} pesquisadores.`,
  alternates: { canonical: "/analise-de-curriculo" },
  openGraph: {
    title: "Análise de currículo grátis com IA",
    description: "Descubra o score de contratação do seu currículo e os erros que estão te tirando das entrevistas.",
    url: "/analise-de-curriculo",
  },
};

const faq = [
  {
    q: "Como funciona a análise de currículo?",
    a: `Você envia o arquivo (PDF, Word, TXT ou foto) ou cola o texto. A IA lê cada linha e avalia seu currículo com base em múltiplos estudos sobre o mercado e sobre o que quem contrata gosta de ler — uma metodologia construída por cerca de ${site.research.researchers} pesquisadores da área.`,
  },
  {
    q: "O que vem no diagnóstico gratuito?",
    a: "Seu score de contratação de 0 a 100, a nota em seis dimensões (impacto, palavras-chave, ATS, clareza, estrutura e posicionamento), a lista dos problemas encontrados — do mais grave ao menos grave — e um exemplo de como um trecho seu ficaria reescrito.",
  },
  {
    q: "Preciso informar o cargo desejado?",
    a: "Não é obrigatório, mas recomendamos. Com o cargo (e, se tiver, a descrição da vaga), a IA avalia as palavras-chave certas para a sua área e o diagnóstico fica muito mais preciso.",
  },
  {
    q: "E depois do diagnóstico?",
    a: `Se quiser, você desbloqueia o currículo reconstruído por ${formatPrice()} (pagamento único, via Pix ou cartão). Ele é gerado na hora, otimizado para ATS, com PDF pronto para enviar.`,
  },
];

const deliverables = [
  { icon: Gauge, title: "Score de contratação", text: "Uma nota de 0 a 100 calculada por média ponderada de seis dimensões." },
  { icon: ListChecks, title: "Problemas, em ordem", text: "Do crítico ao médio, com o trecho exato do seu currículo que causa cada um." },
  { icon: ScanText, title: "Teste de leitura ATS", text: "Se os sistemas de triagem conseguem ler e classificar seu arquivo." },
  { icon: WandSparkles, title: "Uma amostra da reescrita", text: "Um trecho seu reconstruído pela metodologia — para você ver a diferença." },
];

export default function AnalysisPage() {
  const { criteria } = knowledgeFigures();
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Início", path: "/" },
            { name: "Análise de currículo", path: "/analise-de-curriculo" },
          ]),
          faqJsonLd(faq),
        ]}
      />
      <section className="relative overflow-hidden pb-16 pt-32 md:pt-40">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute left-1/2 top-0 h-[32rem] w-[60rem] -translate-x-1/2 rounded-full bg-prime-500/15 blur-[140px]" />
          <div className="absolute -left-40 top-40 size-[26rem] rounded-full border-[10px] border-neon-400/15 blur-[2px]" />
          <div className="absolute inset-0 bg-grid opacity-30 mask-radial" />
        </div>
        <Container className="flex flex-col items-center">
          <Eyebrow>Diagnóstico gratuito · resultado em ~1 minuto</Eyebrow>
          <h1 className="mt-6 max-w-3xl text-center text-4xl font-semibold leading-[1.08] md:text-6xl">
            Análise de currículo <span className="text-gradient">com IA</span>
          </h1>
          <p className="mt-5 max-w-2xl text-center text-base leading-relaxed text-slate-400 md:text-lg">
            Seu currículo é analisado com base em múltiplos estudos sobre o mercado e sobre o que as pessoas que contratam
            gostam de ler — {criteria} critérios, 6 dimensões, {site.research.researchers} pesquisadores por trás da metodologia.
          </p>
          <div className="mt-12 w-full">
            <UploadForm criteria={criteria} researchers={site.research.researchers} />
          </div>
        </Container>
      </section>

      <section className="relative py-20">
        <Container>
          <SectionHeading
            eyebrow="O que você recebe"
            title={
              <>
                Um raio-x completo, <span className="text-gradient">de graça</span>
              </>
            }
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {deliverables.map((d) => (
              <div key={d.title} className="glass rounded-3xl p-6">
                <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-prime-500/30 to-neon-400/10 ring-1 ring-white/10">
                  <d.icon className="size-5 text-prime-200" />
                </span>
                <h2 className="mt-5 font-sans text-base font-semibold tracking-normal">{d.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{d.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="relative py-16">
        <Container className="max-w-3xl">
          <div className="prose-prime">
            <h2>Por que fazer uma análise de currículo antes de se candidatar?</h2>
            <p>
              A maioria das empresas usa sistemas de triagem (ATS) e recrutadores que leem dezenas de currículos por vaga. Se o
              seu não deixa claro, em poucos segundos, o cargo-alvo, as suas conquistas e as palavras-chave da área, ele é
              descartado — mesmo que você seja a pessoa certa.
            </p>
            <p>
              A análise do {site.name} mostra exatamente onde o seu currículo perde pontos: resultados sem números, tarefas
              descritas como responsabilidades, clichês, falta de palavras-chave, estrutura que confunde o ATS e dados pessoais
              que não deveriam estar ali. Você descobre o que corrigir antes de gastar sua próxima candidatura.
            </p>
            <h2>Análise feita com base em pesquisa, não em achismo</h2>
            <p>
              Os critérios vêm de múltiplos estudos sobre o mercado de trabalho e sobre o que as pessoas que contratam gostam de
              ler, conduzidos por uma equipe de cerca de {site.research.researchers} pesquisadores da área. Cada dimensão tem
              peso definido e critérios objetivos — por isso o score é consistente e comparável.
            </p>
          </div>
        </Container>
      </section>

      <Faq items={faq} title="Dúvidas sobre a análise" />
      <FinalCta title="Seu currículo pode estar te custando entrevistas." subtitle="Descubra em um minuto — o diagnóstico é gratuito." />
    </>
  );
}
