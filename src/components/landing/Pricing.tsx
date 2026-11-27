import { Check, LockKeyholeOpen, ShieldCheck } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Container, SectionHeading } from "@/components/ui/Section";
import { formatPrice } from "@/lib/site";

const free = [
  "Score de contratação de 0 a 100",
  "Nota em cada uma das 6 dimensões",
  "Lista dos problemas que estão te eliminando",
  "Exemplo de reescrita de um trecho seu",
];

const paid = [
  "Currículo completo reconstruído pela IA",
  "Formato otimizado para sistemas ATS",
  "PDF e Word (.docx) prontos para enviar",
  "Relatório com cada melhoria e o porquê",
  "Título e seção “Sobre” para o LinkedIn",
  "Edição do texto direto na tela",
];

export function Pricing() {
  return (
    <section id="precos" className="relative scroll-mt-28 py-24 md:py-32">
      <Container>
        <SectionHeading
          eyebrow="Preço"
          title={
            <>
              Diagnóstico grátis. <span className="text-gradient">Currículo novo por {formatPrice()}.</span>
            </>
          }
          subtitle="Você só paga se quiser o currículo reconstruído. Pagamento único — sem assinatura, sem surpresa."
        />

        <div className="mx-auto mt-16 grid max-w-5xl gap-6 md:grid-cols-[1fr_1.15fr]">
          <div className="glass flex flex-col rounded-[2rem] p-8 md:p-10">
            <p className="text-sm font-medium text-slate-400">Diagnóstico</p>
            <p className="mt-3 font-display text-5xl font-semibold text-white">Grátis</p>
            <p className="mt-2 text-sm text-slate-500">Sem cadastro e sem cartão</p>
            <ul className="mt-8 flex-1 space-y-3.5">
              {free.map((item) => (
                <li key={item} className="flex gap-3 text-sm text-slate-300">
                  <Check className="mt-0.5 size-4 shrink-0 text-slate-400" />
                  {item}
                </li>
              ))}
            </ul>
            <ButtonLink href="/analise-de-curriculo" variant="outline" className="mt-10">
              Fazer meu diagnóstico
            </ButtonLink>
          </div>

          <div className="glass-strong border-gradient relative flex flex-col overflow-hidden rounded-[2rem] p-8 shadow-glow md:p-10">
            <div aria-hidden className="pointer-events-none absolute -right-20 -top-28 size-80 rounded-full bg-prime-500/25 blur-[90px]" />
            <div className="relative flex items-center justify-between">
              <p className="text-sm font-medium text-prime-200">Currículo Prime</p>
              <span className="rounded-full bg-gradient-to-r from-prime-500 to-neon-500 px-3 py-1 text-xs font-semibold text-white">
                Recomendado
              </span>
            </div>
            <p className="relative mt-3 flex items-end gap-2">
              <span className="font-display text-5xl font-semibold text-white">{formatPrice()}</span>
              <span className="pb-1.5 text-sm text-slate-400">pagamento único</span>
            </p>
            <p className="relative mt-2 text-sm text-slate-400">Desbloqueie logo depois do diagnóstico</p>
            <ul className="relative mt-8 flex-1 space-y-3.5">
              {paid.map((item) => (
                <li key={item} className="flex gap-3 text-sm text-slate-200">
                  <span className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-prime-400 to-neon-400">
                    <Check className="size-3 text-white" strokeWidth={3} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <ButtonLink href="/analise-de-curriculo" className="relative mt-10" size="lg">
              <LockKeyholeOpen className="size-5" />
              Quero meu currículo novo
            </ButtonLink>
            <p className="relative mt-4 flex items-center justify-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="size-4 text-aqua-400" />
              Pix ou cartão · pagamento seguro via Stripe
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
