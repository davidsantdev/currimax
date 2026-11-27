import { absoluteUrl, site } from "@/lib/site";

/* Geradores de JSON-LD (schema.org). */

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": absoluteUrl("/#organization"),
    name: site.name,
    url: site.url,
    logo: absoluteUrl("/icon.svg"),
    email: site.contact.email,
    description: site.description,
    areaServed: { "@type": "Country", name: "Brasil" },
    knowsAbout: ["Currículo", "Recrutamento e seleção", "ATS", "Mercado de trabalho", "Carreira"],
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": absoluteUrl("/#website"),
    name: site.name,
    url: site.url,
    inLanguage: site.language,
    publisher: { "@id": absoluteUrl("/#organization") },
  };
}

export function softwareJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "@id": absoluteUrl("/#app"),
    name: site.name,
    url: site.url,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    inLanguage: site.language,
    description: site.description,
    publisher: { "@id": absoluteUrl("/#organization") },
    offers: [
      {
        "@type": "Offer",
        name: "Diagnóstico de currículo",
        price: "0",
        priceCurrency: "BRL",
        availability: "https://schema.org/InStock",
      },
      {
        "@type": "Offer",
        name: "Currículo reconstruído e otimizado para ATS",
        price: (site.price.amountCents / 100).toFixed(2),
        priceCurrency: "BRL",
        availability: "https://schema.org/InStock",
      },
    ],
    featureList: [
      "Análise de currículo com score de contratação",
      "Avaliação em 6 dimensões",
      "Currículo otimizado para sistemas ATS",
      "Criação de currículo do zero com perguntas guiadas",
      "PDF pronto para enviar",
      "Textos para o LinkedIn",
    ],
  };
}

export function faqJsonLd(items: ReadonlyArray<{ q: string; a: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: i.a },
    })),
  };
}

export function breadcrumbJsonLd(items: ReadonlyArray<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function articleJsonLd(post: {
  title: string;
  description: string;
  slug: string;
  date: string;
  updated?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    inLanguage: site.language,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`),
    image: absoluteUrl(`/blog/${post.slug}/opengraph-image`),
    author: { "@type": "Organization", name: `Equipe de pesquisa ${site.name}`, url: absoluteUrl("/metodologia") },
    publisher: { "@id": absoluteUrl("/#organization") },
  };
}
