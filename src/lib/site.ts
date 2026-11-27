/**
 * Configuração central do site. Ajuste aqui nome, preço, números da pesquisa
 * e dados legais — todo o site (textos, SEO, JSON-LD, checkout) lê daqui.
 */

function resolveSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000");
  return raw.replace(/\/+$/, "");
}

export const site = {
  name: "Currículo Prime",
  shortName: "Prime",
  url: resolveSiteUrl(),
  locale: "pt_BR",
  language: "pt-BR",
  tagline: "Seu currículo, reconstruído para ser contratado.",
  description:
    "Análise de currículo com IA treinada em múltiplos estudos sobre o mercado de trabalho e sobre o que recrutadores gostam de ler. Diagnóstico gratuito, currículo otimizado para ATS e pronto para enviar.",
  keywords: [
    "análise de currículo",
    "melhorar currículo",
    "currículo com IA",
    "currículo ATS",
    "criar currículo",
    "currículo profissional",
    "modelo de currículo",
    "revisão de currículo",
    "currículo otimizado",
    "como fazer currículo",
  ],
  /** Número de pesquisadores envolvidos nos estudos que alimentam a IA. */
  research: {
    researchers: 30,
  },
  /** Preço do desbloqueio (centavos). */
  price: {
    amountCents: 2990,
    currency: "brl" as const,
  },
  contact: {
    email: "contato@curriculoprime.com.br",
  },
  /** Preencha com os dados da empresa antes de publicar (Termos/Privacidade). */
  company: {
    legalName: "[RAZÃO SOCIAL DA EMPRESA]",
    cnpj: "[CNPJ]",
    city: "[CIDADE/UF]",
    dpoEmail: "privacidade@curriculoprime.com.br",
  },
  /** Prazo de retenção de dados (dias) — usado pela rotina de limpeza (LGPD). */
  retention: {
    unpaidDays: 30,
    paidDays: 365,
  },
} as const;

export function formatPrice(cents: number = site.price.amountCents): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: site.price.currency.toUpperCase(),
  }).format(cents / 100);
}

export function absoluteUrl(path = "/"): string {
  return `${site.url}${path.startsWith("/") ? path : `/${path}`}`;
}

export const mainNav = [
  { href: "/#como-funciona", label: "Como funciona" },
  { href: "/#o-que-analisamos", label: "O que analisamos" },
  { href: "/metodologia", label: "Pesquisa" },
  { href: "/#precos", label: "Preço" },
  { href: "/blog", label: "Guias" },
] as const;
