import type { Metadata } from "next";
import { Hero } from "@/components/hero/Hero";
import { BeforeAfter } from "@/components/landing/BeforeAfter";
import { Dimensions } from "@/components/landing/Dimensions";
import { Faq } from "@/components/landing/Faq";
import { FinalCta } from "@/components/landing/FinalCta";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Methodology } from "@/components/landing/Methodology";
import { Paths } from "@/components/landing/Paths";
import { Pricing } from "@/components/landing/Pricing";
import { ResearchStats } from "@/components/landing/ResearchStats";
import { JsonLd } from "@/components/seo/JsonLd";
import { Container, SectionHeading } from "@/components/ui/Section";
import { homeFaq } from "@/content/faq";
import { knowledgeFigures } from "@/lib/ai/knowledge";
import { faqJsonLd, softwareJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: `${site.name} — Análise de currículo com IA e currículo otimizado para ATS` },
  description: site.description,
  alternates: { canonical: "/" },
};

export default function HomePage() {
  const { criteria } = knowledgeFigures();
  return (
    <>
      <JsonLd data={[softwareJsonLd(), faqJsonLd(homeFaq)]} />
      <Hero criteria={criteria} />
      <ResearchStats criteria={criteria} />
      <HowItWorks />
      <Dimensions criteria={criteria} />
      <section className="relative py-24 md:py-32">
        <Container>
          <SectionHeading
            eyebrow="A transformação"
            title={
              <>
                Mesma pessoa. <span className="text-gradient">Outro currículo.</span>
              </>
            }
            subtitle="Veja como a metodologia transforma tarefas genéricas em conquistas que fazem o recrutador parar de rolar a tela."
          />
          <div className="mt-14">
            <BeforeAfter />
          </div>
        </Container>
      </section>
      <Methodology />
      <Paths />
      <Pricing />
      <Faq items={homeFaq} />
      <FinalCta />
    </>
  );
}
