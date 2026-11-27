# Currículo Prime

Plataforma que **analisa e reconstrói currículos com IA**, com base em múltiplos estudos sobre o mercado de trabalho e sobre o que as pessoas que contratam gostam de ler (metodologia da equipe de ~30 pesquisadores).

**Fluxo do produto**

1. A pessoa **envia o currículo** (PDF, DOCX, TXT, foto ou texto colado) **ou cria do zero** respondendo perguntas guiadas (com perguntas extras geradas pela IA).
2. Uma **animação futurista** mostra a análise acontecendo em tempo real (leitura, mapeamento de seções, teste ATS, cruzamento com os estudos, score).
3. O **diagnóstico gratuito** mostra o score de contratação, as notas em 6 dimensões e os problemas encontrados — mas o currículo novo fica **bloqueado**.
4. **Pagamento** (Stripe: Pix e cartão).
5. O **currículo reconstruído** é gerado ao vivo, com PDF, edição na tela, relatório de melhorias e textos para o LinkedIn.

---

## Rodando localmente

```bash
npm install
npm run dev
```

Abra http://localhost:3000.

Sem nenhuma chave configurada, o projeto roda em **modo demonstração**: o diagnóstico usa heurísticas locais, o pagamento é simulado e o currículo gerado é ilustrativo — dá para testar o fluxo inteiro. (O modo demonstração **não** funciona em produção.)

Para usar a IA real e o pagamento real, copie `.env.example` para `.env.local` e preencha as chaves (veja abaixo).

## Stack

| Camada | Tecnologia |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) + React 19 + TypeScript |
| Estilo | Tailwind CSS 4 + animações em CSS + WebGL (fundo do hero) e Canvas (rede neural da análise) |
| IA | Claude (Anthropic SDK) — modelo padrão `claude-opus-5-5`, saídas estruturadas e streaming |
| Pagamento | Stripe Checkout (Pix e cartão via métodos dinâmicos) + webhook |
| Banco | libSQL (arquivo SQLite local em dev; Turso em produção) |
| PDF / Word | @react-pdf/renderer e docx (texto real, legível por ATS), gerados no navegador |
| Leitura de arquivos | unpdf (PDF), mammoth (DOCX), visão da IA para PDF escaneado/foto |

## Onde está cada coisa

```
knowledge/                    base de conhecimento da IA (os estudos da equipe entram aqui)
src/lib/site.ts               nome, preço, nº de pesquisadores, dados da empresa, retenção
src/app/(marketing)/          páginas públicas: home, análise, criar do zero, metodologia, guias, termos, privacidade
src/app/(app)/resultado/      diagnóstico + paywall + currículo (privado, noindex)
src/app/api/                  análise (stream), geração (stream), checkout, webhook Stripe, cron LGPD
src/components/analyzer/      formulário de envio + animação da análise (NeuralScan)
src/components/wizard/        assistente "criar do zero"
src/components/results/       diagnóstico, paywall, geração ao vivo, currículo, PDF e Word
src/lib/ai/                   prompts, schemas, chamadas ao Claude, modo demonstração
src/lib/payments/             Stripe Checkout
src/content/blog/             guias (SEO) — um arquivo por artigo
```

## SEO

- Páginas estáticas (SSG) com metadados completos, canonical, Open Graph e imagens OG geradas (`next/og`).
- Dados estruturados JSON-LD: Organization, WebSite, WebApplication (com ofertas), FAQPage, BreadcrumbList, BlogPosting.
- `sitemap.xml`, `robots.txt` e `manifest.webmanifest` automáticos.
- Páginas-ferramenta otimizadas para busca: `/analise-de-curriculo` e `/criar-curriculo`.
- Guias em `/blog` (conteúdo em `src/content/blog/`) — publicar novos guias aumenta muito o tráfego orgânico.
- Resultados privados (`/resultado/*`) com `noindex`.

---

## Como "treinar" a IA com o estudo da equipe

Tudo que está na pasta **`knowledge/`** é carregado no "cérebro" da IA a cada análise:

| Arquivo | Conteúdo |
|---|---|
| `01-principios-fundamentais.md` | Princípios gerais e regra de verdade (nunca inventar) |
| `02-rubrica-de-avaliacao.md` | Dimensões, pesos, faixas de score e **critérios** (cada `- ` vira um critério contado no site) |
| `03-ats-e-triagem.md` | Como os sistemas de triagem leem currículos |
| `04-escrita-e-impacto.md` | Fórmula de bullets, verbos de ação, resumo, clichês |
| `05-mercado-brasileiro.md` | Convenções do mercado brasileiro |

Para incluir as conclusões do estudo: edite esses arquivos ou crie novos `.md` (ex.: `06-estudo-recrutadores-2026.md`). Arquivos que começam com `_` são ignorados. Escreva como regras e evidências objetivas. Em dev, as mudanças valem na hora; em produção, a cada deploy.

Os textos do site (número de pesquisadores, preço, dados da empresa, prazos de retenção) ficam em **`src/lib/site.ts`**.

---

## Variáveis de ambiente

| Variável | Para quê |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | URL pública (canonical, sitemap, OG). Ex.: `https://www.seudominio.com.br` |
| `ANTHROPIC_API_KEY` | Chave da API do Claude |
| `ANTHROPIC_MODEL` | (opcional) modelo; padrão `claude-opus-5-5` |
| `AI_EFFORT_DIAGNOSE` / `AI_EFFORT_GENERATE` | (opcional) esforço de raciocínio: `low`…`max` |
| `STRIPE_SECRET_KEY` | Chave do Stripe (prefira chave restrita `rk_`) |
| `STRIPE_WEBHOOK_SECRET` | Segredo do webhook do Stripe |
| `DATABASE_URL` / `DATABASE_AUTH_TOKEN` | Banco Turso (obrigatório em produção) |
| `CRON_SECRET` | Protege a rotina diária de limpeza de dados (LGPD) |
| `RESEND_API_KEY` / `EMAIL_FROM` | (opcional) envia por e-mail o link do currículo após o pagamento |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` | (opcional, recomendado) anti-robô Cloudflare Turnstile no envio de análises |
| `GOOGLE_SITE_VERIFICATION` | (opcional) verificação do Google Search Console |

## Colocando no ar (Vercel)

1. Importe o repositório na Vercel.
2. Crie um banco no [Turso](https://turso.tech) e preencha `DATABASE_URL` e `DATABASE_AUTH_TOKEN`.
3. Preencha `ANTHROPIC_API_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_SITE_URL` e `CRON_SECRET` (como variáveis *sensitive*).
4. **Stripe**: em *Settings → Payment methods*, ative **Cartão** e **Pix**. Em *Developers → Webhooks*, crie um endpoint para `https://SEU-DOMINIO/api/webhooks/stripe` com os eventos `checkout.session.completed`, `checkout.session.async_payment_succeeded` e `checkout.session.async_payment_failed`. O webhook é obrigatório: é ele que libera o currículo quando o Pix é confirmado.
5. Conecte o domínio e cadastre o site no Google Search Console (envie o `sitemap.xml`).

O `vercel.json` já define a região `gru1` (São Paulo) e o cron diário de limpeza.

## Antes de lançar

- [ ] Preencher razão social, CNPJ, cidade e e-mails em `src/lib/site.ts`.
- [ ] Revisar Termos de uso e Política de privacidade com assessoria jurídica.
- [ ] Ajustar o número exato de pesquisadores em `src/lib/site.ts` (`research.researchers`).
- [ ] Incluir os estudos da equipe em `knowledge/`.
- [ ] Testar um pagamento real (cartão e Pix) em modo de teste do Stripe.

## Problemas comuns

- **A página recarrega sem parar no `npm run dev`** depois de mudar variáveis `NEXT_PUBLIC_*`: pare o servidor, apague a pasta `.next/dev` (é só cache) e rode `npm run dev` de novo.
- **"A análise está temporariamente indisponível" em produção**: falta `ANTHROPIC_API_KEY` (o modo demonstração é desligado em produção de propósito).
- **Pagamento aprovado mas o currículo não libera**: confira o webhook do Stripe e o `STRIPE_WEBHOOK_SECRET` (Pix é confirmado pelo webhook).

## Scripts

```bash
npm run dev        # desenvolvimento
npm run build      # build de produção
npm run start      # servir o build
npm run lint       # ESLint
npm run typecheck  # TypeScript
npm run test:ai    # testa a IA real (diagnóstico + reconstrução) no terminal — requer ANTHROPIC_API_KEY
npm run test:ai -- caminho/do/curriculo.pdf   # o mesmo, com um currículo seu
```

> O primeiro teste depois de configurar a chave é o `npm run test:ai`: ele mostra o diagnóstico e o currículo reconstruído no terminal, sem precisar abrir o site.
