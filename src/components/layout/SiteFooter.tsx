import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { posts } from "@/content/blog";
import { site } from "@/lib/site";

const groups = [
  {
    title: "Produto",
    links: [
      { href: "/analise-de-curriculo", label: "Análise de currículo" },
      { href: "/criar-curriculo", label: "Criar currículo do zero" },
      { href: "/metodologia", label: "Metodologia e pesquisa" },
      { href: "/#precos", label: "Preço" },
      { href: "/#faq", label: "Perguntas frequentes" },
    ],
  },
  {
    title: "Guias",
    links: posts.slice(0, 5).map((p) => ({ href: `/blog/${p.slug}`, label: p.shortTitle })),
  },
  {
    title: "Legal",
    links: [
      { href: "/termos", label: "Termos de uso" },
      { href: "/privacidade", label: "Política de privacidade" },
      { href: `mailto:${site.contact.email}`, label: "Contato" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="relative mt-24 border-t border-white/[0.06] bg-ink-950">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-prime-400/50 to-transparent"
      />
      <div className="mx-auto grid w-full max-w-6xl gap-12 px-5 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-8">
        <div className="flex flex-col gap-4">
          <Logo />
          <p className="max-w-xs text-sm leading-relaxed text-slate-400">
            Análise e reconstrução de currículos com IA, baseada em múltiplos estudos sobre o mercado de trabalho e sobre o que
            as pessoas que contratam gostam de ler.
          </p>
          <p className="text-xs text-slate-500">Pagamento seguro via Stripe · Pix e cartão</p>
        </div>
        {groups.map((group) => (
          <div key={group.title}>
            <h2 className="font-sans text-sm font-semibold tracking-normal text-white">{group.title}</h2>
            <ul className="mt-4 space-y-2.5">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-slate-400 transition-colors hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/[0.06]">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-5 py-6 text-xs text-slate-500 md:flex-row md:items-center md:justify-between md:px-8">
          <p>
            © {new Date().getFullYear()} {site.name}. Todos os direitos reservados.
          </p>
          {site.company.legalName.startsWith("[") ? null : (
            <p>
              {site.company.legalName} · CNPJ {site.company.cnpj}
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}
