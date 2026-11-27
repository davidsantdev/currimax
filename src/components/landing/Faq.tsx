import { Plus } from "lucide-react";
import { Container, SectionHeading } from "@/components/ui/Section";

export function Faq({
  items,
  title = "Perguntas frequentes",
  id = "faq",
}: {
  items: ReadonlyArray<{ q: string; a: string }>;
  title?: string;
  id?: string;
}) {
  return (
    <section id={id} className="relative scroll-mt-28 py-24 md:py-28">
      <Container className="max-w-4xl">
        <SectionHeading eyebrow="Dúvidas" title={title} />
        <div className="mt-12 space-y-3">
          {items.map((item, i) => (
            <details
              key={item.q}
              className="glass group rounded-2xl px-6 py-5 transition-colors open:border-prime-400/25 open:bg-white/[0.04]"
              {...(i === 0 ? { open: true } : {})}
            >
              <summary className="flex cursor-pointer items-center justify-between gap-6 text-left">
                <h3 className="font-sans text-base font-medium tracking-normal text-white md:text-[1.05rem]">{item.q}</h3>
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-white/10 transition-transform duration-300 group-open:rotate-45">
                  <Plus className="size-4 text-slate-300" />
                </span>
              </summary>
              <p className="mt-4 pr-10 text-[0.95rem] leading-relaxed text-slate-400">{item.a}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
