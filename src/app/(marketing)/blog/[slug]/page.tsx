import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock, Sparkles } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
import { getPost, posts } from "@/content/blog";
import { headings, renderMarkdown } from "@/lib/markdown";
import { articleJsonLd, breadcrumbJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.description,
    keywords: post.keywords,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url: `/blog/${post.slug}`,
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      authors: [`Equipe de pesquisa ${site.name}`],
    },
    twitter: { card: "summary_large_image", title: post.title, description: post.description },
  };
}

const dateFmt = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "long", year: "numeric" });

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const html = renderMarkdown(post.body);
  const toc = headings(post.body);
  const others = posts.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <>
      <JsonLd
        data={[
          articleJsonLd(post),
          breadcrumbJsonLd([
            { name: "Início", path: "/" },
            { name: "Guias", path: "/blog" },
            { name: post.shortTitle, path: `/blog/${post.slug}` },
          ]),
        ]}
      />
      <article className="relative pb-16 pt-32 md:pt-40">
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[26rem] w-[56rem] -translate-x-1/2 rounded-full bg-prime-500/15 blur-[140px]" />
        <Container className="max-w-6xl">
          <nav aria-label="Trilha" className="text-sm text-slate-500">
            <Link href="/blog" className="inline-flex items-center gap-1.5 hover:text-slate-300">
              <ArrowLeft className="size-4" /> Todos os guias
            </Link>
          </nav>
          <header className="mt-8 max-w-3xl">
            <h1 className="text-3xl font-semibold leading-[1.12] md:text-5xl">{post.title}</h1>
            <p className="mt-5 text-lg leading-relaxed text-slate-400">{post.description}</p>
            <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-slate-500">
              <span>Equipe de pesquisa {site.name}</span>
              <span>·</span>
              <time dateTime={post.date}>{dateFmt.format(new Date(`${post.date}T12:00:00`))}</time>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="size-4" /> {post.readingMinutes} min de leitura
              </span>
            </div>
          </header>

          <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_18rem]">
            <div className="prose-prime min-w-0 max-w-3xl" dangerouslySetInnerHTML={{ __html: html }} />
            <aside className="hidden lg:block">
              <div className="sticky top-28 space-y-5">
                {toc.length ? (
                  <nav aria-label="Neste guia" className="glass rounded-3xl p-5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Neste guia</p>
                    <ol className="mt-3 space-y-2">
                      {toc.map((h) => (
                        <li key={h.id}>
                          <a href={`#${h.id}`} className="text-sm leading-snug text-slate-400 hover:text-white">
                            {h.text}
                          </a>
                        </li>
                      ))}
                    </ol>
                  </nav>
                ) : null}
                <div className="glass-strong border-gradient rounded-3xl p-5">
                  <Sparkles className="size-5 text-neon-300" />
                  <p className="mt-3 font-display text-lg font-semibold text-white">Qual é o score do seu currículo?</p>
                  <p className="mt-1.5 text-sm text-slate-400">Diagnóstico gratuito em cerca de 1 minuto.</p>
                  <ButtonLink href="/analise-de-curriculo" size="sm" className="mt-4 w-full">
                    Analisar grátis
                  </ButtonLink>
                </div>
              </div>
            </aside>
          </div>
        </Container>
      </article>

      <section className="pb-24">
        <Container className="max-w-6xl">
          <div className="glass-strong border-gradient relative overflow-hidden rounded-[2rem] p-8 md:flex md:items-center md:justify-between md:p-10">
            <div className="max-w-xl">
              <p className="font-display text-2xl font-semibold text-white md:text-3xl">Coloque este guia em prática em 1 minuto.</p>
              <p className="mt-2 text-slate-400">
                A IA aplica a metodologia no seu currículo e mostra exatamente o que corrigir. O diagnóstico é gratuito.
              </p>
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row md:mt-0">
              <ButtonLink href="/analise-de-curriculo">
                Analisar meu currículo <ArrowRight className="size-4" />
              </ButtonLink>
              <ButtonLink href="/criar-curriculo" variant="outline">
                Criar do zero
              </ButtonLink>
            </div>
          </div>

          <h2 className="mt-16 text-2xl font-semibold">Continue lendo</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {others.map((p) => (
              <Link key={p.slug} href={`/blog/${p.slug}`} className="glass rounded-3xl p-6 transition-colors hover:border-white/15">
                <p className="text-xs text-slate-500">{p.readingMinutes} min de leitura</p>
                <p className="mt-2 font-semibold leading-snug text-white">{p.title}</p>
              </Link>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
