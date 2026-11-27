"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  BrainCircuit,
  Briefcase,
  Check,
  GraduationCap,
  Loader2,
  MessageSquareText,
  Plus,
  RotateCcw,
  Sparkles,
  Target,
  Trash2,
  UserRound,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { NeuralScan } from "@/components/analyzer/NeuralScan";
import { useAnalysisRun } from "@/components/analyzer/useAnalysisRun";
import { TURNSTILE_SITE_KEY, Turnstile } from "@/components/security/Turnstile";
import { SENIORITIES, SENIORITY_LABEL, type Seniority } from "@/lib/ai/meta";
import type { FollowupQuestion } from "@/lib/events";
import { skillSuggestions } from "@/lib/skill-suggestions";
import { SelectInput, TagInput, TextArea, TextInput, formatMonthYear } from "./fields";

interface Experience {
  role: string;
  company: string;
  start: string;
  end: string;
  current: boolean;
  description: string;
}
interface Education {
  course: string;
  institution: string;
  status: string;
  period: string;
}
interface WizardData {
  targetRole: string;
  seniority: Seniority | "";
  jobDescription: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  linkedin: string;
  website: string;
  noExperience: boolean;
  experiences: Experience[];
  education: Education[];
  skills: string[];
  languages: Array<{ language: string; level: string }>;
  certifications: string;
  about: string;
  extras: string;
  answers: Record<string, string>;
}

const emptyExperience = (): Experience => ({ role: "", company: "", start: "", end: "", current: false, description: "" });
const emptyEducation = (): Education => ({ course: "", institution: "", status: "", period: "" });

const initialData: WizardData = {
  targetRole: "",
  seniority: "",
  jobDescription: "",
  fullName: "",
  email: "",
  phone: "",
  city: "",
  linkedin: "",
  website: "",
  noExperience: false,
  experiences: [emptyExperience()],
  education: [emptyEducation()],
  skills: [],
  languages: [],
  certifications: "",
  about: "",
  extras: "",
  answers: {},
};

const STORAGE_KEY = "cp:wizard-v1";
const LEVELS = ["Básico", "Intermediário", "Avançado", "Fluente", "Nativo"];
const STATUSES = ["Concluído", "Cursando", "Trancado", "Incompleto"];

const STEPS: Array<{ key: string; title: string; subtitle: string; icon: LucideIcon }> = [
  { key: "goal", title: "Seu objetivo", subtitle: "Para onde você quer ir", icon: Target },
  { key: "contact", title: "Seus dados", subtitle: "Como te encontrar", icon: UserRound },
  { key: "experience", title: "Experiências", subtitle: "O que você já fez", icon: Briefcase },
  { key: "education", title: "Formação", subtitle: "Estudos e cursos", icon: GraduationCap },
  { key: "skills", title: "Habilidades", subtitle: "Ferramentas e idiomas", icon: Wrench },
  { key: "about", title: "Sobre você", subtitle: "O que te diferencia", icon: MessageSquareText },
  { key: "followups", title: "Perguntas da IA", subtitle: "Aprofundando conquistas", icon: BrainCircuit },
];

function subscribeStorage(cb: () => void) {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
}

function readSavedRaw(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

function parseSaved(raw: string): WizardData {
  if (!raw) return initialData;
  try {
    return { ...initialData, ...(JSON.parse(raw) as Partial<WizardData>) };
  } catch {
    return initialData;
  }
}

function toProfile(d: WizardData, questions: FollowupQuestion[]) {
  return {
    fullName: d.fullName.trim(),
    email: d.email.trim(),
    phone: d.phone.trim(),
    city: d.city.trim(),
    linkedin: d.linkedin.trim(),
    website: d.website.trim(),
    targetRole: d.targetRole.trim(),
    seniority: d.seniority || undefined,
    about: d.about.trim(),
    experiences: d.noExperience
      ? []
      : d.experiences
          .filter((e) => e.role.trim() || e.company.trim() || e.description.trim())
          .map((e) => ({ ...e, end: e.current ? "" : e.end })),
    education: d.education.filter((e) => e.course.trim() || e.institution.trim()),
    skills: d.skills,
    languages: d.languages.filter((l) => l.language.trim()),
    certifications: d.certifications.trim(),
    extras: d.extras.trim(),
    followups: questions.map((q) => ({ question: q.question, answer: (d.answers[q.question] ?? "").trim() })).filter((f) => f.answer),
  };
}

export function CreateWizard({ criteria, researchers }: { criteria: number; researchers: number }) {
  // Rascunho salvo neste navegador (leitura segura para hidratação) + edições da sessão.
  const savedRaw = useSyncExternalStore(subscribeStorage, readSavedRaw, () => "");
  const saved = useMemo(() => parseSaved(savedRaw), [savedRaw]);
  const [edits, setEdits] = useState<WizardData | null>(null);
  const data = edits ?? saved;
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [questions, setQuestions] = useState<FollowupQuestion[] | null>(null);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [cfToken, setCfToken] = useState<string | null>(null);
  const [cfNonce, setCfNonce] = useState(0);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const { state, start, reset } = useAnalysisRun();
  const topRef = useRef<HTMLDivElement>(null);

  // Salva o rascunho (com atraso) a cada edição
  useEffect(() => {
    if (!edits) return;
    const t = window.setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(edits));
      } catch {
        /* armazenamento indisponível */
      }
    }, 400);
    return () => window.clearTimeout(t);
  }, [edits]);

  const overlay = state.status !== "idle";
  useEffect(() => {
    if (!overlay) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [overlay]);

  const set = <K extends keyof WizardData>(key: K, value: WizardData[K]) => setEdits((d) => ({ ...(d ?? saved), [key]: value }));
  const suggestions = useMemo(() => skillSuggestions(data.targetRole), [data.targetRole]);

  const validate = (index: number): boolean => {
    const e: Record<string, string> = {};
    if (index === 0 && data.targetRole.trim().length < 2) e.targetRole = "Conte qual cargo ou área você quer conquistar.";
    if (index === 1) {
      if (data.fullName.trim().length < 2) e.fullName = "Informe seu nome completo.";
      if (!data.email.trim() && !data.phone.trim()) e.email = "Informe pelo menos um contato: e-mail ou telefone.";
      if (data.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email.trim())) e.email = "Este e-mail parece incompleto.";
    }
    if (index === 2 && !data.noExperience && !data.experiences.some((x) => x.role.trim() || x.company.trim())) {
      e.experiences = "Adicione pelo menos uma experiência — ou marque que ainda não tem experiência profissional.";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const loadQuestions = async () => {
    setLoadingQuestions(true);
    try {
      const res = await fetch("/api/followups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile: toProfile(data, []), jobDescription: data.jobDescription }),
      });
      const json = (await res.json()) as { questions?: FollowupQuestion[] };
      setQuestions(json.questions ?? []);
    } catch {
      setQuestions([]);
    } finally {
      setLoadingQuestions(false);
    }
  };

  const goTo = (next: number) => {
    setDirection(next > step ? 1 : -1);
    setStep(next);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    if (STEPS[next]?.key === "followups" && questions === null && !loadingQuestions) void loadQuestions();
  };

  const nextStep = () => {
    if (!validate(step)) return;
    if (step < STEPS.length - 1) goTo(step + 1);
  };

  const submit = () => {
    for (let i = 0; i < 3; i++) {
      if (!validate(i)) {
        goTo(i);
        return;
      }
    }
    if (TURNSTILE_SITE_KEY && !cfToken) {
      setSubmitError("Confirme a verificação de segurança acima do botão.");
      return;
    }
    setSubmitError(null);
    const profile = toProfile(data, questions ?? []);
    void start({ profile, jobDescription: data.jobDescription.trim(), cfToken }, `${profile.targetRole} (criado do zero)`);
    setCfToken(null);
    setCfNonce((n) => n + 1);
  };

  const restart = () => {
    if (!window.confirm("Apagar todas as respostas e começar de novo?")) return;
    setEdits(initialData);
    setQuestions(null);
    setStep(0);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* noop */
    }
  };

  const current = STEPS[step]!;
  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <div ref={topRef} className="mx-auto grid w-full max-w-6xl scroll-mt-28 gap-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
      {/* trilha de etapas */}
      <aside className="hidden lg:block">
        <ol className="glass sticky top-28 space-y-1 rounded-3xl p-3">
          {STEPS.map((s, i) => {
            const done = i < step;
            const active = i === step;
            return (
              <li key={s.key}>
                <button
                  type="button"
                  onClick={() => (i <= step ? goTo(i) : undefined)}
                  disabled={i > step}
                  className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors ${
                    active ? "bg-white/[0.07]" : i < step ? "hover:bg-white/[0.04]" : "opacity-50"
                  }`}
                >
                  <span
                    className={`inline-flex size-9 shrink-0 items-center justify-center rounded-xl ring-1 ${
                      done
                        ? "bg-gradient-to-br from-prime-400 to-neon-400 text-white ring-transparent"
                        : active
                          ? "bg-prime-500/20 text-prime-100 ring-prime-400/50"
                          : "bg-white/[0.03] text-slate-500 ring-white/10"
                    }`}
                  >
                    {done ? <Check className="size-4" strokeWidth={3} /> : <s.icon className="size-4" />}
                  </span>
                  <span className="min-w-0">
                    <span className={`block text-sm font-medium ${active ? "text-white" : "text-slate-300"}`}>{s.title}</span>
                    <span className="block truncate text-xs text-slate-500">{s.subtitle}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <button type="button" onClick={restart} className="mt-3 inline-flex items-center gap-1.5 px-3 text-xs text-slate-500 hover:text-slate-300">
          <RotateCcw className="size-3.5" /> Recomeçar do zero
        </button>
      </aside>

      <div className="min-w-0">
        <div className="mb-4 lg:hidden">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>
              Etapa {step + 1} de {STEPS.length} · {current.title}
            </span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-prime-400 to-neon-400 transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="glass-strong border-gradient relative overflow-hidden rounded-[2rem] p-6 shadow-glow md:p-9">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={current.key}
              custom={direction}
              initial={{ opacity: 0, x: direction * 28, filter: "blur(6px)" }}
              animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, x: direction * -28, filter: "blur(6px)" }}
              transition={{ duration: 0.32, ease: [0.2, 0.7, 0.2, 1] }}
            >
              <div className="mb-7 flex items-start gap-4">
                <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-prime-500/40 to-neon-400/20 ring-1 ring-white/10">
                  <current.icon className="size-5 text-white" />
                </span>
                <div>
                  <h2 className="text-2xl font-semibold md:text-[1.7rem]">{current.title}</h2>
                  <p className="mt-1 text-sm text-slate-400">
                    {
                      {
                        goal: "A IA vai escrever todo o currículo pensando nesse objetivo.",
                        contact: "Só o essencial. Nada de CPF, RG, estado civil ou foto — o mercado não pede mais isso.",
                        experience: "Escreva do seu jeito. A IA transforma em linguagem profissional — sem inventar nada.",
                        education: "Faculdade, técnico, ensino médio, cursos longos. O que tiver.",
                        skills: "Ferramentas, sistemas, métodos e idiomas que você realmente domina.",
                        about: "Conte o que te torna diferente. Projetos, voluntariado, prêmios, conquistas.",
                        followups: "Perguntas feitas pela IA a partir das suas respostas. Elas extraem o que mais pesa na contratação.",
                      }[current.key]
                    }
                  </p>
                </div>
              </div>

              {current.key === "goal" ? (
                <div className="space-y-6">
                  <TextInput
                    label="Qual cargo ou área você quer conquistar?"
                    value={data.targetRole}
                    onChange={(v) => set("targetRole", v)}
                    placeholder="Ex.: Assistente Administrativo, Vendedor, Analista de Dados"
                    error={errors.targetRole}
                    maxLength={120}
                  />
                  <div>
                    <p className="mb-2 text-sm font-medium text-slate-200">Em que momento da carreira você está?</p>
                    <div className="flex flex-wrap gap-2">
                      {SENIORITIES.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => set("seniority", data.seniority === s ? "" : s)}
                          className={`rounded-full border px-4 py-2 text-sm transition-all ${
                            data.seniority === s
                              ? "border-prime-400/70 bg-prime-500/20 text-white shadow-[0_0_20px_-6px_rgb(99_102_241/0.8)]"
                              : "border-white/10 text-slate-300 hover:border-white/25"
                          }`}
                        >
                          {SENIORITY_LABEL[s]}
                        </button>
                      ))}
                    </div>
                  </div>
                  <TextArea
                    label="Tem uma vaga específica em mente? Cole a descrição"
                    optional
                    value={data.jobDescription}
                    onChange={(v) => set("jobDescription", v)}
                    rows={4}
                    maxLength={12000}
                    placeholder="Requisitos, atividades, diferenciais… A IA alinha seu currículo às palavras-chave da vaga."
                  />
                </div>
              ) : null}

              {current.key === "contact" ? (
                <div className="grid gap-5 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <TextInput label="Nome completo" value={data.fullName} onChange={(v) => set("fullName", v)} error={errors.fullName} autoComplete="name" maxLength={120} />
                  </div>
                  <TextInput label="E-mail" value={data.email} onChange={(v) => set("email", v)} type="email" inputMode="email" autoComplete="email" error={errors.email} placeholder="voce@email.com" />
                  <TextInput label="Telefone / WhatsApp" value={data.phone} onChange={(v) => set("phone", v)} type="tel" inputMode="tel" autoComplete="tel" placeholder="(11) 99999-9999" maxLength={40} />
                  <TextInput label="Cidade / UF" value={data.city} onChange={(v) => set("city", v)} placeholder="Ex.: Recife/PE" maxLength={80} autoComplete="address-level2" />
                  <TextInput label="LinkedIn" optional value={data.linkedin} onChange={(v) => set("linkedin", v)} placeholder="linkedin.com/in/seu-perfil" maxLength={200} inputMode="url" />
                  <div className="md:col-span-2">
                    <TextInput label="Site, portfólio ou GitHub" optional value={data.website} onChange={(v) => set("website", v)} placeholder="Ex.: behance.net/voce" maxLength={200} inputMode="url" />
                  </div>
                </div>
              ) : null}

              {current.key === "experience" ? (
                <div className="space-y-5">
                  <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.02] px-4 py-3 text-sm text-slate-300">
                    <input
                      type="checkbox"
                      checked={data.noExperience}
                      onChange={(e) => set("noExperience", e.target.checked)}
                      className="size-4 accent-[#6366f1]"
                    />
                    Ainda não tenho experiência profissional (primeiro emprego)
                  </label>
                  {data.noExperience ? (
                    <p className="rounded-2xl border border-aqua-400/20 bg-aqua-400/[0.05] px-4 py-3 text-sm leading-relaxed text-aqua-100">
                      Sem problema! Na etapa “Sobre você”, conte projetos da escola ou faculdade, trabalhos voluntários, freelas, bicos e
                      cursos. A IA valoriza tudo isso com a mesma metodologia.
                    </p>
                  ) : (
                    <>
                      {data.experiences.map((exp, i) => (
                        <div key={i} className="rounded-3xl border border-white/10 bg-white/[0.02] p-5">
                          <div className="mb-4 flex items-center justify-between">
                            <p className="text-sm font-semibold text-white">Experiência {i + 1}</p>
                            {data.experiences.length > 1 ? (
                              <button
                                type="button"
                                onClick={() => set("experiences", data.experiences.filter((_, j) => j !== i))}
                                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-red-300"
                              >
                                <Trash2 className="size-3.5" /> Remover
                              </button>
                            ) : null}
                          </div>
                          <div className="grid gap-4 md:grid-cols-2">
                            <TextInput
                              label="Cargo"
                              value={exp.role}
                              onChange={(v) => set("experiences", data.experiences.map((x, j) => (j === i ? { ...x, role: v } : x)))}
                              placeholder="Ex.: Atendente"
                              maxLength={120}
                            />
                            <TextInput
                              label="Empresa"
                              value={exp.company}
                              onChange={(v) => set("experiences", data.experiences.map((x, j) => (j === i ? { ...x, company: v } : x)))}
                              placeholder="Ex.: Supermercado Bom Preço"
                              maxLength={120}
                            />
                            <TextInput
                              label="Início"
                              value={exp.start}
                              onChange={(v) => set("experiences", data.experiences.map((x, j) => (j === i ? { ...x, start: formatMonthYear(v) } : x)))}
                              placeholder="mm/aaaa"
                              inputMode="numeric"
                              maxLength={7}
                            />
                            {exp.current ? (
                              <div className="flex items-end">
                                <p className="h-12 w-full rounded-2xl border border-white/10 bg-ink-950/40 px-4 py-3 text-sm text-slate-400">Atual</p>
                              </div>
                            ) : (
                              <TextInput
                                label="Fim"
                                value={exp.end}
                                onChange={(v) => set("experiences", data.experiences.map((x, j) => (j === i ? { ...x, end: formatMonthYear(v) } : x)))}
                                placeholder="mm/aaaa"
                                inputMode="numeric"
                                maxLength={7}
                              />
                            )}
                          </div>
                          <label className="mt-3 flex items-center gap-2 text-sm text-slate-400">
                            <input
                              type="checkbox"
                              checked={exp.current}
                              onChange={(e) => set("experiences", data.experiences.map((x, j) => (j === i ? { ...x, current: e.target.checked } : x)))}
                              className="size-4 accent-[#6366f1]"
                            />
                            Trabalho aqui atualmente
                          </label>
                          <div className="mt-4">
                            <TextArea
                              label="O que você fazia e quais resultados alcançou?"
                              value={exp.description}
                              onChange={(v) => set("experiences", data.experiences.map((x, j) => (j === i ? { ...x, description: v } : x)))}
                              rows={4}
                              maxLength={4000}
                              placeholder="Ex.: atendia uns 50 clientes por dia, cuidava do caixa, treinei 2 pessoas novas, a loja bateu a meta 3 meses seguidos…"
                              hint="Números ajudam muito: quantidades, metas, prazos, tamanho de equipe. Se não lembrar exato, aproxime."
                            />
                          </div>
                        </div>
                      ))}
                      {errors.experiences ? <p className="text-sm text-red-300">{errors.experiences}</p> : null}
                      {data.experiences.length < 8 ? (
                        <button
                          type="button"
                          onClick={() => set("experiences", [...data.experiences, emptyExperience()])}
                          className="inline-flex items-center gap-2 rounded-full border border-dashed border-white/20 px-4 py-2 text-sm text-slate-300 hover:border-prime-400/60 hover:text-white"
                        >
                          <Plus className="size-4" /> Adicionar outra experiência
                        </button>
                      ) : null}
                    </>
                  )}
                </div>
              ) : null}

              {current.key === "education" ? (
                <div className="space-y-5">
                  {data.education.map((ed, i) => (
                    <div key={i} className="rounded-3xl border border-white/10 bg-white/[0.02] p-5">
                      <div className="mb-4 flex items-center justify-between">
                        <p className="text-sm font-semibold text-white">Formação {i + 1}</p>
                        {data.education.length > 1 ? (
                          <button
                            type="button"
                            onClick={() => set("education", data.education.filter((_, j) => j !== i))}
                            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-red-300"
                          >
                            <Trash2 className="size-3.5" /> Remover
                          </button>
                        ) : null}
                      </div>
                      <div className="grid gap-4 md:grid-cols-2">
                        <TextInput
                          label="Curso"
                          value={ed.course}
                          onChange={(v) => set("education", data.education.map((x, j) => (j === i ? { ...x, course: v } : x)))}
                          placeholder="Ex.: Administração, Técnico em Enfermagem, Ensino Médio"
                        />
                        <TextInput
                          label="Instituição"
                          value={ed.institution}
                          onChange={(v) => set("education", data.education.map((x, j) => (j === i ? { ...x, institution: v } : x)))}
                          placeholder="Ex.: Universidade Federal…"
                        />
                        <SelectInput
                          label="Situação"
                          value={ed.status}
                          onChange={(v) => set("education", data.education.map((x, j) => (j === i ? { ...x, status: v } : x)))}
                          options={STATUSES}
                        />
                        <TextInput
                          label="Período"
                          optional
                          value={ed.period}
                          onChange={(v) => set("education", data.education.map((x, j) => (j === i ? { ...x, period: v } : x)))}
                          placeholder="Ex.: 2020 – 2024 ou conclusão em 12/2026"
                          maxLength={40}
                        />
                      </div>
                    </div>
                  ))}
                  {data.education.length < 6 ? (
                    <button
                      type="button"
                      onClick={() => set("education", [...data.education, emptyEducation()])}
                      className="inline-flex items-center gap-2 rounded-full border border-dashed border-white/20 px-4 py-2 text-sm text-slate-300 hover:border-prime-400/60 hover:text-white"
                    >
                      <Plus className="size-4" /> Adicionar formação
                    </button>
                  ) : null}
                </div>
              ) : null}

              {current.key === "skills" ? (
                <div className="space-y-6">
                  <TagInput
                    label="Habilidades, ferramentas e sistemas"
                    values={data.skills}
                    onChange={(v) => set("skills", v)}
                    placeholder="Ex.: Excel, atendimento ao cliente, SAP…"
                    suggestions={suggestions}
                  />
                  <div>
                    <p className="mb-2 text-sm font-medium text-slate-200">Idiomas</p>
                    <div className="space-y-3">
                      {data.languages.map((l, i) => (
                        <div key={i} className="flex flex-wrap items-center gap-3">
                          <input
                            value={l.language}
                            onChange={(e) => set("languages", data.languages.map((x, j) => (j === i ? { ...x, language: e.target.value } : x)))}
                            placeholder="Idioma"
                            maxLength={40}
                            aria-label="Idioma"
                            className="h-11 min-w-[9rem] flex-1 rounded-2xl border border-white/10 bg-ink-950/60 px-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-prime-400/60 focus:outline-none"
                          />
                          <select
                            value={l.level}
                            onChange={(e) => set("languages", data.languages.map((x, j) => (j === i ? { ...x, level: e.target.value } : x)))}
                            aria-label="Nível"
                            className="h-11 rounded-2xl border border-white/10 bg-ink-950/60 px-4 text-sm text-slate-100 focus:border-prime-400/60 focus:outline-none"
                          >
                            <option value="">Nível…</option>
                            {LEVELS.map((lv) => (
                              <option key={lv}>{lv}</option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => set("languages", data.languages.filter((_, j) => j !== i))}
                            className="inline-flex size-9 items-center justify-center rounded-full text-slate-500 hover:bg-white/[0.06] hover:text-red-300"
                            aria-label="Remover idioma"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                      ))}
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => set("languages", [...data.languages, { language: "", level: "" }])}
                          className="inline-flex items-center gap-2 rounded-full border border-dashed border-white/20 px-4 py-2 text-sm text-slate-300 hover:border-prime-400/60 hover:text-white"
                        >
                          <Plus className="size-4" /> Adicionar idioma
                        </button>
                        {!data.languages.some((l) => /ingl/i.test(l.language)) ? (
                          <button
                            type="button"
                            onClick={() => set("languages", [...data.languages, { language: "Inglês", level: "" }])}
                            className="rounded-full border border-white/10 px-3 py-2 text-xs text-slate-400 hover:text-white"
                          >
                            + Inglês
                          </button>
                        ) : null}
                        {!data.languages.some((l) => /espanh/i.test(l.language)) ? (
                          <button
                            type="button"
                            onClick={() => set("languages", [...data.languages, { language: "Espanhol", level: "" }])}
                            className="rounded-full border border-white/10 px-3 py-2 text-xs text-slate-400 hover:text-white"
                          >
                            + Espanhol
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                  <TextArea
                    label="Cursos e certificações"
                    optional
                    value={data.certifications}
                    onChange={(v) => set("certifications", v)}
                    rows={3}
                    placeholder={"Um por linha. Ex.:\nExcel Avançado — Fundação Bradesco (2023)\nAtendimento ao Cliente — SENAC (2022)"}
                  />
                </div>
              ) : null}

              {current.key === "about" ? (
                <div className="space-y-6">
                  <TextArea
                    label="Como você se descreveria profissionalmente?"
                    optional
                    value={data.about}
                    onChange={(v) => set("about", v)}
                    rows={4}
                    placeholder="Ex.: trabalho com vendas há 3 anos, gosto de lidar com pessoas e sou bom em fechar negócio com cliente indeciso…"
                  />
                  <TextArea
                    label="Projetos, voluntariado, prêmios ou outras conquistas"
                    optional
                    value={data.extras}
                    onChange={(v) => set("extras", v)}
                    rows={4}
                    placeholder="Ex.: organizei a feira de ciências da escola, fui voluntário na ONG X por 1 ano, ganhei o prêmio de melhor vendedor de 2023…"
                  />
                </div>
              ) : null}

              {current.key === "followups" ? (
                <div className="space-y-5">
                  {loadingQuestions || questions === null ? (
                    <div className="flex flex-col items-center gap-4 py-10 text-center">
                      <span className="relative inline-flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-prime-500/40 to-neon-400/20 ring-1 ring-white/10">
                        <BrainCircuit className="size-7 text-white" />
                        <span className="absolute inset-0 animate-ping rounded-2xl ring-1 ring-neon-300/40" />
                      </span>
                      <p className="font-display text-lg font-semibold text-white">A IA está lendo suas respostas…</p>
                      <p className="max-w-sm text-sm text-slate-400">Ela vai fazer perguntas personalizadas para encontrar conquistas e números que fortalecem seu currículo.</p>
                    </div>
                  ) : questions.length ? (
                    questions.map((q, i) => (
                      <div key={q.question} className="rounded-3xl border border-white/10 bg-white/[0.02] p-5">
                        <p className="flex gap-2.5 text-[0.95rem] font-medium leading-relaxed text-white">
                          <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-prime-400 to-neon-400 text-xs font-bold">
                            {i + 1}
                          </span>
                          {q.question}
                        </p>
                        <p className="mb-3 ml-8 mt-1 text-xs text-slate-500">{q.why}</p>
                        <textarea
                          value={data.answers[q.question] ?? ""}
                          onChange={(e) => set("answers", { ...data.answers, [q.question]: e.target.value })}
                          placeholder={q.placeholder}
                          rows={2}
                          maxLength={1500}
                          aria-label={q.question}
                          className="w-full resize-y rounded-2xl border border-white/10 bg-ink-950/60 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-prime-400/60 focus:outline-none focus:ring-4 focus:ring-prime-500/15"
                        />
                      </div>
                    ))
                  ) : (
                    <p className="rounded-2xl border border-white/10 bg-white/[0.02] px-4 py-4 text-sm text-slate-400">
                      Tudo certo! Já temos o suficiente para montar seu diagnóstico.
                    </p>
                  )}
                  <p className="text-xs text-slate-500">Todas as respostas são opcionais — responda o que souber.</p>
                  <Turnstile key={cfNonce} onToken={setCfToken} />
                  {submitError ? <p className="text-center text-sm text-red-300">{submitError}</p> : null}
                </div>
              ) : null}
            </motion.div>
          </AnimatePresence>

          <div className="mt-9 flex flex-col-reverse items-stretch justify-between gap-3 border-t border-white/[0.07] pt-6 sm:flex-row sm:items-center">
            {step > 0 ? (
              <button
                type="button"
                onClick={() => goTo(step - 1)}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/10 px-5 text-sm text-slate-300 hover:bg-white/[0.05] hover:text-white"
              >
                <ArrowLeft className="size-4" /> Voltar
              </button>
            ) : (
              <Link href="/analise-de-curriculo" className="text-center text-sm text-slate-500 hover:text-slate-300">
                Já tenho currículo → enviar arquivo
              </Link>
            )}
            {step < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={nextStep}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-b from-prime-400 to-prime-600 px-7 text-sm font-semibold text-white shadow-[0_10px_40px_-12px_rgb(99_102_241/0.9)] hover:brightness-110"
              >
                Continuar <ArrowRight className="size-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={submit}
                disabled={loadingQuestions || overlay}
                className="group relative inline-flex h-12 items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-b from-prime-400 to-prime-600 px-7 text-sm font-semibold text-white shadow-[0_10px_40px_-12px_rgb(99_102_241/0.9)] hover:brightness-110 disabled:opacity-60"
              >
                {loadingQuestions ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
                Gerar meu diagnóstico
              </button>
            )}
          </div>
        </div>
        <p className="mt-4 text-center text-xs text-slate-500">
          Suas respostas ficam salvas só neste navegador até você enviar. Ao continuar, você concorda com os{" "}
          <Link href="/termos" className="underline underline-offset-2">
            Termos
          </Link>{" "}
          e a{" "}
          <Link href="/privacidade" className="underline underline-offset-2">
            Privacidade
          </Link>
          .
        </p>
      </div>

      {overlay ? (
        <NeuralScan
          state={state}
          mode="create"
          criteria={criteria}
          researchers={researchers}
          fileLabel="perfil"
          onRetry={() => (TURNSTILE_SITE_KEY ? reset() : submit())}
          onClose={reset}
        />
      ) : null}
    </div>
  );
}
