import type { Metadata } from "next";
import { Faq } from "@/components/landing/Faq";
import { FinalCta } from "@/components/landing/FinalCta";
import { JsonLd } from "@/components/seo/JsonLd";
import { Container, Eyebrow } from "@/components/ui/Section";
import { CreateWizard } from "@/components/wizard/CreateWizard";
import { knowledgeFigures } from "@/lib/ai/knowledge";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/seo";
import { formatPrice, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Criar currículo online com IA — do zero, com perguntas guiadas",
  description:
    "Não tem currículo? Responda perguntas simples e a IA monta um currículo profissional, otimizado para ATS, com base em estudos sobre o que recrutadores gostam de ler. Ideal para primeiro emprego.",
  alternates: { canonical: "/criar-curriculo" },
  openGraph: {
    title: "Criar currículo do zero com IA",
    description: "Perguntas guiadas + IA treinada em estudos de recrutamento = currículo profissional pronto para enviar.",
    url: "/criar-curriculo",
  },
};

const faq = [
  {
    q: "Consigo criar um currículo sem nenhuma experiência?",
    a: "Sim. Marque que é seu primeiro emprego e conte projetos, cursos, trabalhos voluntários ou freelas. A IA valoriza tudo isso com a mesma metodologia usada para profissionais experientes.",
  },
  {
    q: "Preciso escrever bonito?",
    a: "Não. Escreva do seu jeito, como se estivesse contando para um amigo. A IA transforma em linguagem profissional — sem inventar nada que você não fez.",
  },
  {
    q: "O que são as perguntas da IA?",
    a: "Depois das etapas principais, a IA lê suas respostas e faz de 3 a 5 perguntas personalizadas para descobrir números, resultados e conquistas — o que mais pesa na hora da contratação.",
  },
  {
    q: "Quanto custa?",
    a: `O diagnóstico do seu perfil é gratuito. Para desbloquear o currículo completo, pronto em PDF, o valor é ${formatPrice()} (pagamento único, Pix ou cartão).`,
  },
];

export default function CreatePage() {
  const { criteria } = knowledgeFigures();
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Início", path: "/" },
            { name: "Criar currículo", path: "/criar-curriculo" },
          ]),
          faqJsonLd(faq),
        ]}
      />
      <section className="relative overflow-hidden pb-16 pt-32 md:pt-40">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute left-1/2 top-0 h-[30rem] w-[60rem] -translate-x-1/2 rounded-full bg-prime-500/15 blur-[140px]" />
          <div className="absolute -right-40 top-56 size-[26rem] rounded-full border-[10px] border-aqua-400/10 blur-[2px]" />
        </div>
        <Container className="flex flex-col items-center">
          <Eyebrow>Sem currículo? Sem problema.</Eyebrow>
          <h1 className="mt-6 max-w-3xl text-center text-4xl font-semibold leading-[1.08] md:text-6xl">
            Criar currículo <span className="text-gradient">do zero, com IA</span>
          </h1>
          <p className="mt-5 max-w-2xl text-center text-base leading-relaxed text-slate-400 md:text-lg">
            Responda perguntas simples sobre sua trajetória. A IA aprofunda o que importa e monta seu currículo seguindo a metodologia
            construída por {site.research.researchers} pesquisadores da área.
          </p>
        </Container>
        <div className="mt-12 px-5 md:px-8">
          <CreateWizard criteria={criteria} researchers={site.research.researchers} />
        </div>
      </section>
      <Faq items={faq} title="Dúvidas sobre criar do zero" />
      <FinalCta title="Já tem um currículo?" subtitle="Envie o arquivo e descubra em um minuto o que está te impedindo de ser chamado." />
    </>
  );
}
