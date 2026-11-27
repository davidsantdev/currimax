import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

// CSP moderada: o checkout do Stripe é uma página hospedada (redirect), então
// não carregamos Stripe.js no site. Em dev o React precisa de 'unsafe-eval'.
// Cloudflare Turnstile (anti-robô opcional) carrega script e iframe próprios.
const TURNSTILE = "https://challenges.cloudflare.com";

const csp = [
  "default-src 'self'",
  // 'wasm-unsafe-eval': o gerador de PDF (react-pdf/yoga) usa WebAssembly no navegador.
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' ${TURNSTILE}${isProd ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self' data: blob: ${TURNSTILE}`,
  `frame-src ${TURNSTILE}`,
  "worker-src 'self' blob:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self' https://checkout.stripe.com",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // Pacotes com binários nativos / workers que não devem ser empacotados.
  serverExternalPackages: ["@libsql/client", "libsql", "mammoth", "unpdf"],
  // A base de conhecimento da IA (pasta /knowledge) é lida em tempo de execução.
  outputFileTracingIncludes: {
    "/api/**/*": ["./knowledge/**/*"],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        // Páginas privadas: nunca indexar nem vazar a URL por referer.
        source: "/resultado/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
      {
        source: "/api/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/analisar", destination: "/analise-de-curriculo", permanent: true },
      { source: "/criar", destination: "/criar-curriculo", permanent: true },
    ];
  },
};

export default nextConfig;
