import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { Container, Eyebrow } from "@/components/ui/Section";
import { posts } from "@/content/blog";
import { breadcrumbJsonLd } from "@/lib/seo";
import { absoluteUrl, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Guias de currículo — dicas práticas baseadas em pesquisa",
  description: "Guias completos para fazer um currículo que passa nos filtros ATS e convence recrutadores: estrutura, resumo profissional, verbos de ação, erros comuns e primeiro emprego.",
  alternates: { canonical: "/blog" },
  openGraph: { title: `Guias de currículo | ${site.name}`, url: "/blog" },
};

const dateFmt = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "long", year: "numeric" });

export default function BlogIndex() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Início", path: "/" },
            { name: "Guias", path: "/blog" },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "Blog",
            name: `Guias de currículo — ${site.name}`,
            url: absoluteUrl("/blog"),
            inLanguage: site.language,
            blogPost: posts.map((p) => ({ "@type": "BlogPosting", headline: p.title, url: absoluteUrl(`/blog/${p.slug}`), datePublished: p.date })),
          },
        ]}
      />
      <section className="relative overflow-hidden pb-24 pt-32 md:pt-40">
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[28rem] w-[60rem] -translate-x-1/2 rounded-full bg-prime-500/15 blur-[140px]" />
        <Container>
          <div className="flex flex-col items-center text-center">
            <Eyebrow>Guias</Eyebrow>
            <h1 className="mt-6 max-w-3xl text-4xl font-semibold leading-[1.08] md:text-6xl">
              Tudo para o seu currículo <span className="text-gradient">ser chamado</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base text-slate-400 md:text-lg">
              Guias práticos, diretos ao ponto, baseados na mesma metodologia que treina a nossa IA.
            </p>
          </div>

          <div className="mt-16 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post, i) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className={`glass group relative flex flex-col overflow-hidden rounded-3xl p-7 transition-all duration-500 hover:-translate-y-1 hover:border-white/15 ${
                  i === 0 ? "md:col-span-2 lg:col-span-2" : ""
                }`}
              >
                <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-prime-500/10 opacity-0 blur-3xl transition-opacity duration-700 group-hover:opacity-100" />
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <time dateTime={post.date}>{dateFmt.format(new Date(`${post.date}T12:00:00`))}</time>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="size-3.5" /> {post.readingMinutes} min
                  </span>
                </div>
                <h2 className={`mt-4 font-semibold leading-snug ${i === 0 ? "text-2xl md:text-3xl" : "text-xl"}`}>{post.title}</h2>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-400">{post.description}</p>
                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-neon-300">
                  Ler guia <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
