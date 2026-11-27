import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, PenLine } from "lucide-react";
import { HeroShader } from "@/components/hero/HeroShader";
import { ButtonLink } from "@/components/ui/Button";
import { CATEGORY_KEYS, CATEGORY_META } from "@/lib/ai/meta";
import { site } from "@/lib/site";

export function Hero({ criteria }: { criteria: number }) {
  return (
    <section className="relative isolate flex min-h-[100svh] items-center overflow-hidden pb-16 pt-32 md:pt-36">
      {/* Fallback/base: brilhos em CSS (aparecem antes do WebGL e sem ele) */}
      <div aria-hidden className="absolute inset-0 -z-20 bg-ink-950">
        <div className="absolute -left-[28%] top-[18%] h-[95vh] w-[60vw] rounded-full border-[18px] border-neon-400/25 blur-[2px] [box-shadow:0_0_120px_20px_rgb(34_225_255/0.18),inset_0_0_120px_10px_rgb(34_225_255/0.12)]" />
        <div className="absolute -right-[24%] -top-[30%] h-[110vh] w-[58vw] rounded-full border-[22px] border-aqua-400/20 blur-[2px] [box-shadow:0_0_140px_30px_rgb(99_102_241/0.18),inset_0_0_120px_10px_rgb(45_226_200/0.1)]" />
        <div className="absolute left-1/2 top-0 h-64 w-[48rem] -translate-x-1/2 rounded-full bg-prime-500/20 blur-[120px]" />
      </div>
      <HeroShader className="-z-10" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-48 bg-gradient-to-b from-transparent to-ink-950" />

      <div className="mx-auto flex w-full max-w-6xl flex-col items-center px-5 text-center md:px-8">
        <Link
          href="/metodologia"
          className="group animate-rise inline-flex items-center gap-2.5 rounded-full border border-aqua-400/50 bg-ink-950/40 px-5 py-2 text-[0.8rem] font-medium text-aqua-300 shadow-[0_0_30px_-8px_rgb(45_226_200/0.65)] backdrop-blur-md transition-colors hover:border-aqua-300 hover:text-white"
        >
          <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          Baseado em estudos de {site.research.researchers} pesquisadores
        </Link>

        <h1 className="mt-8 max-w-5xl text-[2.7rem] font-semibold leading-[1.04] tracking-[-0.035em] sm:text-6xl md:text-7xl lg:text-[5.2rem]">
          <span className="block animate-rise [animation-delay:80ms]">Seu próximo emprego</span>
          <span className="block animate-rise pb-2 [animation-delay:160ms]">
            <span className="text-gradient">começa no currículo.</span>
          </span>
        </h1>

        <p className="mt-7 max-w-2xl animate-rise text-base leading-relaxed text-slate-300/90 [animation-delay:240ms] md:text-lg">
          Nossa IA lê cada linha do seu currículo e o compara com múltiplos estudos sobre o mercado de trabalho e sobre o que
          as pessoas que contratam gostam de ler. Depois, reconstrói tudo o que está te impedindo de ser chamado.
        </p>

        <div className="mt-10 flex animate-rise flex-col items-center gap-3 [animation-delay:320ms] sm:flex-row">
          <ButtonLink href="/analise-de-curriculo" size="lg" className="w-full sm:w-auto">
            Analisar meu currículo grátis
            <ArrowRight className="size-5" />
          </ButtonLink>
          <ButtonLink href="/criar-curriculo" variant="neon" size="lg" className="w-full sm:w-auto">
            <PenLine className="size-[1.1rem]" />
            Criar do zero
          </ButtonLink>
        </div>

        <ul className="mt-6 flex animate-rise flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-400 [animation-delay:400ms]">
          {["Diagnóstico gratuito", "Sem cadastro", "Pronto em minutos"].map((item) => (
            <li key={item} className="inline-flex items-center gap-1.5">
              <Check className="size-4 text-aqua-400" />
              {item}
            </li>
          ))}
        </ul>

        <div className="mt-16 flex w-full animate-rise flex-col items-center gap-4 [animation-delay:520ms]">
          <p className="text-xs uppercase tracking-[0.22em] text-slate-500">
            Avaliado em 6 dimensões · {criteria} critérios
          </p>
          <ul className="flex flex-wrap items-center justify-center gap-x-7 gap-y-3">
            {CATEGORY_KEYS.map((key) => (
              <li key={key} className="inline-flex items-center gap-2 text-sm font-medium text-slate-400">
                <span className="size-1.5 rounded-full bg-gradient-to-br from-prime-300 to-neon-400 shadow-[0_0_10px_rgb(34_225_255/0.8)]" />
                {CATEGORY_META[key].short}
              </li>
            ))}
          </ul>
        </div>

        <a
          href="#como-funciona"
          aria-label="Rolar para Como funciona"
          className="mt-14 hidden h-11 w-7 items-start justify-center rounded-full border border-white/25 p-1.5 md:flex"
        >
          <span className="size-1.5 animate-scroll-dot rounded-full bg-white" />
        </a>
      </div>
    </section>
  );
}
