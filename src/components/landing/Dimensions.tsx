import { BadgeCheck, Compass, FileSearch, KeyRound, LayoutList, TrendingUp, type LucideIcon } from "lucide-react";
import { Container, SectionHeading } from "@/components/ui/Section";
import { CATEGORY_KEYS, CATEGORY_META, type CategoryKey } from "@/lib/ai/meta";

const icons: Record<CategoryKey, { icon: LucideIcon; tint: string; bar: string }> = {
  impacto: { icon: TrendingUp, tint: "from-fuchsia-500/30 to-prime-500/10 text-fuchsia-200", bar: "from-fuchsia-400 to-prime-400" },
  palavras_chave: { icon: KeyRound, tint: "from-amber-400/30 to-orange-500/10 text-amber-200", bar: "from-amber-300 to-orange-400" },
  ats: { icon: FileSearch, tint: "from-neon-400/30 to-sky-500/10 text-neon-200", bar: "from-neon-300 to-sky-400" },
  clareza: { icon: BadgeCheck, tint: "from-emerald-400/30 to-aqua-400/10 text-emerald-200", bar: "from-emerald-300 to-aqua-400" },
  estrutura: { icon: LayoutList, tint: "from-sky-400/30 to-prime-500/10 text-sky-200", bar: "from-sky-300 to-prime-400" },
  posicionamento: { icon: Compass, tint: "from-violet-400/30 to-fuchsia-500/10 text-violet-200", bar: "from-violet-300 to-fuchsia-400" },
};

export function Dimensions({ criteria }: { criteria: number }) {
  return (
    <section id="o-que-analisamos" className="relative scroll-mt-28 py-24 md:py-32">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-grid mask-radial opacity-60" />
      <Container>
        <SectionHeading
          eyebrow="O que analisamos"
          title={
            <>
              Seu score de contratação, <span className="text-gradient">dimensão por dimensão</span>
            </>
          }
          subtitle={`A nota final é uma média ponderada de seis dimensões e ${criteria} critérios objetivos, definidos a partir dos estudos sobre como quem contrata lê um currículo.`}
        />
        <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORY_KEYS.map((key) => {
            const meta = CATEGORY_META[key];
            const style = icons[key];
            const Icon = style.icon;
            return (
              <article
                key={key}
                className="glass group relative overflow-hidden rounded-3xl p-7 transition-all duration-500 hover:-translate-y-1 hover:border-white/15"
              >
                <div
                  aria-hidden
                  className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-prime-500/10 opacity-0 blur-3xl transition-opacity duration-700 group-hover:opacity-100"
                />
                <div className="flex items-center justify-between">
                  <span className={`inline-flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br ring-1 ring-white/10 ${style.tint}`}>
                    <Icon className="size-[1.35rem]" />
                  </span>
                  <span className="text-xs font-medium text-slate-500">peso {Math.round(meta.weight * 100)}%</span>
                </div>
                <h3 className="mt-6 text-xl font-semibold">{meta.label}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{meta.description}</p>
                <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${style.bar}`}
                    style={{ width: `${Math.round(meta.weight * 100 * 3.4)}%` }}
                  />
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
