import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";

export function FinalCta({
  title = "Descubra o que está te impedindo de ser chamado.",
  subtitle = "Leva um minuto. O diagnóstico é grátis — e pode mudar a sua próxima entrevista.",
}: {
  title?: string;
  subtitle?: string;
}) {
  return (
    <section className="relative py-24">
      <Container>
        <div className="relative isolate overflow-hidden rounded-[2.5rem] border border-white/10 px-6 py-20 text-center md:px-16">
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-br from-prime-700/50 via-ink-900 to-ink-950" />
          <div aria-hidden className="absolute -left-24 bottom-[-40%] -z-10 h-[140%] w-[45%] rounded-full border-[14px] border-neon-400/30 blur-[1px] [box-shadow:0_0_90px_10px_rgb(34_225_255/0.25)]" />
          <div aria-hidden className="absolute -right-28 top-[-50%] -z-10 h-[150%] w-[45%] rounded-full border-[16px] border-prime-400/30 blur-[1px] [box-shadow:0_0_90px_10px_rgb(99_102_241/0.3)]" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-grid opacity-40 mask-radial" />
          <h2 className="mx-auto max-w-3xl text-3xl font-semibold leading-tight md:text-5xl">{title}</h2>
          <p className="mx-auto mt-5 max-w-xl text-base text-slate-300 md:text-lg">{subtitle}</p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <ButtonLink href="/analise-de-curriculo" size="lg">
              Analisar meu currículo grátis <ArrowRight className="size-5" />
            </ButtonLink>
            <ButtonLink href="/criar-curriculo" variant="outline" size="lg">
              Criar do zero
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
