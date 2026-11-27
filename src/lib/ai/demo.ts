import "server-only";
import { RESUME_SECTIONS, SENIORITY_LABEL, type CategoryKey, type Severity } from "./meta";
import type { CandidateMaterial } from "./prompts";
import type { DiagnosisModel, Profile, ResumeModel } from "./schemas";

/*
 * MODO DEMONSTRAÇÃO — usado apenas em desenvolvimento quando não há
 * ANTHROPIC_API_KEY. O diagnóstico usa heurísticas reais sobre o texto;
 * o currículo gerado é ilustrativo (montado a partir do material).
 */

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Simula a IA "escrevendo" um JSON aos poucos. */
export async function simulateStream(
  json: string,
  onDelta: (delta: string) => void,
  opts: { thinkMs: number; writeMs: number },
): Promise<void> {
  await sleep(opts.thinkMs);
  const chunks = Math.max(20, Math.ceil(json.length / 26));
  const size = Math.ceil(json.length / chunks);
  const delay = opts.writeMs / chunks;
  for (let i = 0; i < json.length; i += size) {
    onDelta(json.slice(i, i + size));
    await sleep(delay * (0.6 + Math.random() * 0.8));
  }
}

type Issue = DiagnosisModel["issues"][number];

const ROLE_KEYWORDS: Array<[RegExp, string[]]> = [
  [/vend|comercial|sales|representante/i, ["Prospecção ativa", "Negociação", "CRM", "Funil de vendas", "Metas comerciais", "Pós-venda"]],
  [/marketing|social media|conte[uú]do|growth/i, ["Marketing digital", "SEO", "Mídia paga", "Google Analytics", "Funil de conversão", "Gestão de campanhas"]],
  [/desenvolv|program|software|front|back|full ?stack|dev/i, ["Git", "APIs REST", "Testes automatizados", "Cloud (AWS/Azure)", "Metodologias ágeis", "Code review"]],
  [/dados|data|bi\b|analytics/i, ["SQL", "Power BI", "Python", "Modelagem de dados", "Dashboards", "KPIs"]],
  [/financ|cont[aá]bil|fiscal|controladoria/i, ["Conciliação bancária", "Fluxo de caixa", "Excel avançado", "Orçamento", "DRE", "ERP"]],
  [/rh|recursos humanos|recrut|people|talent/i, ["Recrutamento e seleção", "Onboarding", "Indicadores de RH", "Clima organizacional", "Departamento pessoal", "ATS"]],
  [/atendimento|suporte|customer|sac|recep/i, ["Atendimento omnichannel", "Resolução no primeiro contato", "NPS", "CRM", "SLA", "Fidelização"]],
  [/administr|assistente|auxiliar|escrit[oó]rio/i, ["Pacote Office", "Controle de documentos", "Rotinas administrativas", "Indicadores", "ERP", "Gestão de agenda"]],
  [/log[ií]stic|estoque|almoxarif|supply|compras/i, ["Gestão de estoque", "Inventário", "WMS", "Curva ABC", "Negociação com fornecedores", "Indicadores logísticos"]],
  [/enferm|sa[uú]de|cl[ií]nic|hospital/i, ["Protocolos assistenciais", "Segurança do paciente", "Prontuário eletrônico", "Humanização", "Procedimentos técnicos"]],
];

function keywordsFor(role: string): string[] {
  for (const [re, list] of ROLE_KEYWORDS) if (re.test(role)) return list;
  return ["Indicadores de desempenho (KPIs)", "Melhoria de processos", "Gestão de prioridades", "Ferramentas da área", "Resultados mensuráveis"];
}

function firstMatchLine(text: string, re: RegExp): string | null {
  const line = text.split(/\n/).find((l) => re.test(l));
  return line ? line.trim().slice(0, 120) : null;
}

export function demoDiagnosis(material: CandidateMaterial): DiagnosisModel {
  const s = material.stats;
  const text = material.text;
  const role = material.targetRole?.trim() || guessRole(text) || "sua área";
  const issues: Issue[] = [];
  const add = (severity: Severity, category: CategoryKey, title: string, detail: string, evidence: string | null = null) =>
    issues.push({ severity, category, title, detail, evidence });

  if (s && !s.machineReadable) {
    add("critico", "ats", "Arquivo ilegível para sistemas de triagem (ATS)",
      "O arquivo não tem camada de texto (escaneado ou foto). Plataformas de recrutamento não conseguem extrair suas informações, e você pode nem aparecer nas buscas.");
  }
  if (s && !s.hasEmail) {
    add("critico", "ats", "E-mail de contato não encontrado",
      "Sem um e-mail legível, o recrutador e o ATS não conseguem registrar nem contatar você.");
  }
  if (s && s.metrics === 0) {
    add("critico", "impacto", "Nenhum resultado mensurável nas experiências",
      "Sem números (%, R$, volumes, prazos), quem contrata não consegue medir seu impacto e você parece igual aos demais candidatos.",
      firstMatchLine(text, /respons[áa]vel|atua|realiz/i));
  } else if (s && s.metrics < 3) {
    add("alto", "impacto", "Poucos resultados quantificados",
      "Há poucos números comprovando suas entregas. Currículos com resultados mensuráveis são percebidos como mais fortes e confiáveis.");
  }
  if (s && s.actionVerbs < 3) {
    add("alto", "impacto", "Experiências descritas como tarefas, não conquistas",
      "Descrever responsabilidades mostra o cargo, não o valor que você gerou. O recrutador quer saber o que mudou porque você estava lá.",
      firstMatchLine(text, /respons[áa]vel por|auxiliava|participava|atuava/i));
  }
  if (!material.targetRole) {
    add("alto", "posicionamento", "Cargo-alvo não aparece de forma explícita no topo",
      "Nos primeiros segundos, o recrutador precisa entender para qual posição você é a pessoa certa. Sem isso, a leitura perde força.");
  }
  add("alto", "palavras_chave", `Palavras-chave fracas para ${role}`,
    "Recrutadores e sistemas filtram candidatos pelos termos da vaga. Faltam competências e ferramentas que você provavelmente domina, mas não nomeia.");
  if (s && !s.sections.includes("Resumo")) {
    add("alto", "posicionamento", "Falta um resumo profissional com proposta de valor",
      "O resumo é a área mais lida do currículo. Sem ele, você perde a chance de dizer em 3 linhas por que deveria ser chamado.");
  }
  if (s && s.cliches.length) {
    add("medio", "clareza", `Clichês que enfraquecem o texto (${s.cliches.slice(0, 3).join(", ")})`,
      "Expressões genéricas aparecem em milhares de currículos e não provam nada. Evidências concretas convencem mais que adjetivos.",
      firstMatchLine(text, new RegExp(s.cliches[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i")));
  }
  if (s && s.sensitiveData.length) {
    add("alto", "posicionamento", `Dados pessoais desnecessários: ${s.sensitiveData.slice(0, 3).join(", ")}`,
      "Essas informações não ajudam na contratação, abrem espaço para vieses e expõem você. O padrão atual do mercado é omiti-las.");
  }
  if (s && s.sections.includes("Objetivo")) {
    add("medio", "posicionamento", "Seção \"Objetivo\" genérica ocupando o topo",
      "Frases como \"busco uma oportunidade\" não dizem o que você entrega. Um título profissional e um resumo forte funcionam muito melhor.",
      firstMatchLine(text, /objetivo/i));
  }
  if (s && s.bullets < 3 && s.words > 120) {
    add("medio", "clareza", "Texto em blocos corridos, difícil de escanear",
      "Quem contrata lê na diagonal. Bullets curtos com verbo de ação no início tornam suas entregas visíveis em segundos.");
  }
  if (s && s.words > 950) {
    add("medio", "estrutura", "Currículo longo demais para uma leitura rápida",
      "Informação demais dilui o que importa. O ideal é priorizar os últimos 10–15 anos e o que tem relação com a vaga-alvo.");
  }
  if (s && s.words < 200 && material.mode === "upload") {
    add("alto", "estrutura", "Conteúdo curto demais para mostrar seu valor",
      "Faltam detalhes de escopo, ferramentas e resultados. Um currículo raso perde para concorrentes com trajetória parecida, mas mais bem contada.");
  }
  if (s && !s.hasLinkedin) {
    add("medio", "posicionamento", "Perfil do LinkedIn ausente",
      "A maioria dos recrutadores confere o LinkedIn antes de chamar para entrevista. Sem o link, você perde credibilidade e um canal de contato.");
  }
  if (issues.length < 6) {
    add("medio", "ats", "Títulos de seção fora do padrão esperado",
      "Sistemas de triagem procuram seções com nomes convencionais. Títulos criativos ou ausentes atrapalham a leitura automática.");
  }
  if (issues.length < 6) {
    add("medio", "estrutura", "Hierarquia visual pouco clara entre cargo, empresa e período",
      "O olhar do recrutador precisa achar cargo, empresa e datas instantaneamente. Hoje essa leitura exige esforço.");
  }

  const base: Record<CategoryKey, number> = { impacto: 76, palavras_chave: 76, ats: 82, clareza: 76, estrutura: 76, posicionamento: 76 };
  const penalty: Record<Severity, number> = { critico: 30, alto: 17, medio: 9 };
  for (const issue of issues) base[issue.category] -= penalty[issue.severity];
  const score = (k: CategoryKey) => Math.max(16, Math.min(92, base[k]));

  const strengths: string[] = [];
  if (s?.hasEmail && s?.hasPhone) strengths.push("Contato completo e fácil de encontrar");
  if (s?.sections.includes("Experiência")) strengths.push("Experiências organizadas em seção própria");
  if (s && s.metrics > 0) strengths.push("Já apresenta alguns números concretos");
  if (s && s.words >= 300 && s.words <= 850) strengths.push("Tamanho adequado para leitura rápida");
  if (strengths.length < 2) strengths.push("Material com boa base para reconstrução");

  const weak = firstMatchLine(text, /respons[áa]vel por|auxiliava|participava|atuava|realizava/i);
  const sample = weak
    ? {
        before: weak,
        after: `${rewriteDemo(weak)}, resultando em [X%] de melhoria no indicador principal da área.`,
      }
    : null;

  return {
    input_quality: s && s.words < 40 ? "insuficiente" : "ok",
    candidate_first_name: guessName(text)?.split(" ")[0] ?? null,
    detected_role: role,
    seniority: guessSeniority(text),
    sections_found: s?.sections.length ? s.sections : ["Texto sem seções identificáveis"],
    issues: issues.slice(0, 12),
    strengths: strengths.slice(0, 4),
    missing_keywords: keywordsFor(role),
    categories: {
      impacto: { score: score("impacto"), comment: "As experiências mostram o que você fazia, mas pouco do que entregou." },
      palavras_chave: { score: score("palavras_chave"), comment: `Faltam termos que recrutadores de ${role} buscam.` },
      ats: { score: score("ats"), comment: "A estrutura pode atrapalhar a leitura dos sistemas de triagem." },
      clareza: { score: score("clareza"), comment: "O texto pode ser mais direto e escaneável." },
      estrutura: { score: score("estrutura"), comment: "A ordem e o peso das seções podem guiar melhor o olhar." },
      posicionamento: { score: score("posicionamento"), comment: "O topo do currículo ainda não vende o seu perfil." },
    },
    potential_score: 91,
    verdict: "Seu currículo esconde o seu valor: há conquistas reais que hoje passam despercebidas na triagem.",
    sample_rewrite: sample,
  };
}

function rewriteDemo(line: string): string {
  const cleaned = line
    .replace(/^[•\-*▪●◦–—\s]+/, "")
    .replace(/^(fui |era )?respons[áa]vel (por|pel[oa]s?)\s+/i, "Conduzi ")
    .replace(/^auxiliava (n[oa]s?|em|[oa]s?)\s+/i, "Apoiei ")
    .replace(/^participava (d[oa]s?|de)\s+/i, "Contribuí com ")
    .replace(/^atuava (com|n[oa]s?|em)\s+/i, "Atuei em ")
    .replace(/^realizava\s+/i, "Executei ")
    .replace(/^fazia\s+(o|a|os|as)?\s*/i, "Executei ")
    .replace(/[.;]+$/, "");
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function guessSeniority(text: string): DiagnosisModel["seniority"] {
  const label = text.match(/Momento de carreira:\s*(.+)/)?.[1]?.trim();
  const found = (Object.entries(SENIORITY_LABEL) as Array<[DiagnosisModel["seniority"], string]>).find(([, l]) => l === label);
  return found?.[0] ?? "pleno";
}

function guessName(text: string): string | null {
  const fromProfile = text.match(/^Nome:\s*(.+)$/m)?.[1]?.trim();
  if (fromProfile) return fromProfile;
  const first = text.split(/\n/).map((l) => l.trim()).find(Boolean);
  if (!first || first.length > 60 || /\d|@|curr[ií]culo/i.test(first)) return null;
  const words = first.split(/\s+/);
  if (words.length < 2 || words.length > 6) return null;
  return first.replace(/\b\p{L}/gu, (c) => c.toUpperCase());
}

function guessRole(text: string): string | null {
  const lines = text.split(/\n/).map((l) => l.trim()).filter(Boolean).slice(1, 6);
  const role = lines.find((l) => l.length < 60 && !/\d|@|http/i.test(l) && /^[\p{L}\s/&|–-]+$/u.test(l));
  return role ?? null;
}

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const PHONE_RE = /(\+?55\s?)?\(?\d{2}\)?\s?9?\d{4}[-.\s]?\d{4}/;
const LINKEDIN_RE = /(https?:\/\/)?(www\.)?linkedin\.com\/in\/[A-Za-z0-9_-]+\/?/i;

function sentences(text: string): string[] {
  return text
    .split(/(?<=[.;!?])\s+|\n+/)
    .map((s) => s.replace(/^[•\-*\s]+/, "").replace(/[.;]+$/, "").trim())
    .filter((s) => s.length > 8);
}

export function demoResume(material: CandidateMaterial, diagnosis: DiagnosisModel, profile: Profile | null): ResumeModel {
  const role = material.targetRole?.trim() || diagnosis.detected_role || "Profissional";
  const improvements = diagnosis.issues.slice(0, 8).map((i) => ({
    title: i.title,
    description: `Corrigido na reconstrução: ${i.detail}`,
  }));
  const fill_in = [
    { placeholder: "[X%]", hint: "Informe o percentual real de melhoria (ex.: 15%). Se não souber o exato, use uma estimativa que você consiga defender na entrevista." },
  ];

  if (profile) {
    const skills = profile.skills.length ? profile.skills : keywordsFor(role).slice(0, 4);
    return {
      full_name: profile.fullName,
      headline: `${role} | ${skills.slice(0, 3).join(" • ")}`,
      contact: {
        email: profile.email || null,
        phone: profile.phone || null,
        location: profile.city || null,
        linkedin: profile.linkedin || null,
        website: profile.website || null,
      },
      section_order: profile.experiences.length
        ? ["summary", "experience", "education", "skills", "languages", "certifications", "additional"]
        : ["summary", "education", "skills", "languages", "certifications", "additional"],
      summary: `${role} com foco em ${skills.slice(0, 2).join(" e ").toLowerCase()}. ${
        profile.about ? sentences(profile.about)[0] + "." : "Perfil orientado a resultados concretos e aprendizado contínuo."
      } Busca aplicar sua experiência para gerar impacto mensurável na equipe e no negócio.`,
      experience: profile.experiences
        .filter((e) => e.role || e.company)
        .map((e) => ({
          role: e.role || role,
          company: e.company || "Empresa",
          location: null,
          start: e.start || "",
          end: e.current ? "Atual" : e.end || "",
          bullets: (sentences(e.description).length ? sentences(e.description) : ["Descreva aqui uma conquista com número"])
            .slice(0, 5)
            .map((b, i) => (i === 0 ? `${rewriteDemo(b)}, gerando [X%] de melhoria no resultado da área.` : rewriteDemo(b) + ".")),
        })),
      education: profile.education
        .filter((e) => e.course || e.institution)
        .map((e) => ({ degree: e.course, institution: e.institution, period: e.period || null, details: e.status || null })),
      skills: [{ group: "Competências técnicas", items: skills.slice(0, 10) }],
      languages: profile.languages.filter((l) => l.language).map((l) => ({ language: l.language, level: l.level || "Básico" })),
      certifications: profile.certifications
        .split(/\n+/)
        .map((c) => c.trim())
        .filter(Boolean)
        .slice(0, 6)
        .map((name) => ({ name, issuer: null, year: null })),
      projects: [],
      additional: profile.extras.split(/\n+/).map((x) => x.trim()).filter(Boolean).slice(0, 4),
      improvements,
      fill_in,
      linkedin: {
        headline: `${role} | ${skills.slice(0, 3).join(" • ")}`,
        about: `Sou ${role.toLowerCase()} e gosto de transformar trabalho bem feito em resultado visível. (Modo demonstração — configure a IA para gerar o texto real.)`,
      },
      final_score: diagnosis.potential_score,
    };
  }

  const text = material.text;
  const name = guessName(text) ?? "Seu Nome";
  const email = text.match(EMAIL_RE)?.[0] ?? null;
  const phone = text.match(PHONE_RE)?.[0]?.trim() ?? null;
  const linkedin = text.match(LINKEDIN_RE)?.[0] ?? null;
  const weakLines = text
    .split(/\n/)
    .map((l) => l.trim())
    .filter((l) => /^[•\-*▪●◦–]/.test(l) || /respons[áa]vel|realiz|atua|auxili|particip/i.test(l))
    .slice(0, 5);

  return {
    full_name: name,
    headline: `${role} | ${keywordsFor(role).slice(0, 3).join(" • ")}`,
    contact: { email, phone, location: null, linkedin, website: null },
    section_order: [...RESUME_SECTIONS].filter((s) => s !== "projects" && s !== "certifications"),
    summary: `${role} com trajetória construída na prática e foco em resultados. (Modo demonstração: com a IA configurada, este resumo é escrito a partir das suas conquistas reais, seguindo a metodologia.)`,
    experience: [
      {
        role,
        company: "Empresa mais recente (do seu currículo)",
        location: null,
        start: "mm/aaaa",
        end: "Atual",
        bullets: (weakLines.length ? weakLines : ["Atividade principal descrita no seu currículo"]).map(
          (l, i) => (i === 0 ? `${rewriteDemo(l)}, gerando [X%] de melhoria no indicador da área.` : `${rewriteDemo(l)}.`),
        ),
      },
    ],
    education: [{ degree: "Sua formação principal", institution: "Instituição", period: null, details: null }],
    skills: [{ group: "Competências técnicas", items: keywordsFor(role) }],
    languages: [{ language: "Português", level: "Nativo" }],
    certifications: [],
    projects: [],
    additional: ["Modo demonstração: configure ANTHROPIC_API_KEY para gerar o currículo real a partir do seu material."],
    improvements,
    fill_in,
    linkedin: {
      headline: `${role} | ${keywordsFor(role).slice(0, 3).join(" • ")}`,
      about: "Modo demonstração — com a IA configurada, a seção \"Sobre\" do LinkedIn é escrita a partir do seu novo currículo.",
    },
    final_score: diagnosis.potential_score,
  };
}

export function demoFollowups(profile: Profile) {
  const firstExp = profile.experiences.find((e) => e.role || e.company);
  const questions = [
    firstExp
      ? {
          question: `Na sua experiência como ${firstExp.role || "profissional"}${firstExp.company ? ` na ${firstExp.company}` : ""}, qual foi o resultado de que você mais se orgulha? Se puder, use um número.`,
          why: "Resultados com números são o que mais diferencia um currículo na triagem.",
          placeholder: "Ex.: reduzi o tempo de atendimento de 10 para 4 minutos",
        }
      : {
          question: "Conte um projeto (faculdade, curso, voluntariado ou pessoal) em que você entregou algo concreto. Qual foi o resultado?",
          why: "Sem experiência formal, projetos com resultado provam sua capacidade.",
          placeholder: "Ex.: organizei um evento para 120 pessoas com orçamento de R$ 3 mil",
        },
    {
      question: "Qual era o tamanho do seu escopo? (pessoas atendidas, clientes, equipe, volume de vendas, orçamento…)",
      why: "Escopo dá dimensão ao seu trabalho e ajuda o recrutador a enxergar sua senioridade.",
      placeholder: "Ex.: carteira de 80 clientes, equipe de 4 pessoas",
    },
    {
      question: `Quais ferramentas, sistemas ou métodos você usa no dia a dia que são comuns em vagas de ${profile.targetRole}?`,
      why: "Ferramentas são palavras-chave que os sistemas de triagem procuram.",
      placeholder: "Ex.: Excel avançado, SAP, Power BI, Scrum",
    },
    {
      question: "Você já recebeu algum reconhecimento, promoção ou bateu alguma meta importante? Conte qual e quando.",
      why: "Reconhecimentos são prova social de desempenho.",
      placeholder: "Ex.: melhor vendedor do trimestre (2024), promovido em 1 ano",
    },
  ];
  return questions;
}
