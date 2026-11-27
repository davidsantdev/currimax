import { ArrowRight, FileText, MessagesSquare } from "lucide-react";
import Link from "next/link";
import { Container, SectionHeading } from "@/components/ui/Section";

const paths = [
  {
    href: "/analise-de-curriculo",
    icon: FileText,
    kicker: "Já tenho currículo",
    title: "Analisar e reconstruir",
    text: "Envie o arquivo que você tem hoje. A IA encontra os erros, dá seu score e reescreve tudo seguindo a metodologia.",
    items: ["PDF, Word, TXT ou foto", "Score em 6 dimensões", "Problemas apontados linha a linha"],
    cta: "Enviar meu currículo",
    glow: "from-prime-500/25",
  },
  {
    href: "/criar-curriculo",
    icon: MessagesSquare,
    kicker: "Não tenho currículo",
    title: "Criar do zero",
    text: "Responda perguntas simples sobre sua trajetória. A IA aprofunda o que importa e monta um currículo profissional.",
    items: ["Perguntas guiadas", "Ideal para primeiro emprego", "Perguntas personalizadas pela IA"],
    cta: "Começar do zero",
    glow: "from-neon-400/20",
  },
];

export function Paths() {
  return (
    <section className="relative py-24 md:py-28">
      <Container>
        <SectionHeading
          eyebrow="Dois caminhos"
          title={
            <>
              Comece do jeito <span className="text-gradient">que for melhor pra você</span>
            </>
          }
        />
        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {paths.map((p) => (
            <Link
              key={p.href}
              href={p.href}
              className="glass border-gradient group relative flex flex-col overflow-hidden rounded-[2rem] p-8 transition-all duration-500 hover:-translate-y-1 md:p-10"
            >
              <div
                aria-hidden
                className={`pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-gradient-to-br ${p.glow} to-transparent blur-3xl transition-transform duration-700 group-hover:scale-125`}
              />
              <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-white/[0.05] ring-1 ring-white/10">
                <p.icon className="size-6 text-neon-300" />
              </span>
              <p className="mt-8 text-sm font-medium text-slate-400">{p.kicker}</p>
              <h3 className="mt-1 text-2xl font-semibold md:text-3xl">{p.title}</h3>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-slate-400">{p.text}</p>
              <ul className="mt-6 space-y-2">
                {p.items.map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm text-slate-300">
                    <span className="size-1.5 rounded-full bg-neon-400 shadow-[0_0_8px_rgb(34_225_255/0.9)]" />
                    {item}
                  </li>
                ))}
              </ul>
              <span className="mt-10 inline-flex items-center gap-2 text-sm font-semibold text-white">
                {p.cta}
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
