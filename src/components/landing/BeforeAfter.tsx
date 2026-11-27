"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { Sparkles, TriangleAlert } from "lucide-react";

const before = {
  score: 41,
  headline: "Objetivo: atuar na área de atendimento e crescer profissionalmente.",
  bullets: [
    "Responsável pelo atendimento ao cliente.",
    "Fazia relatórios de vendas da equipe.",
    "Pessoa proativa, dinâmica e focada em resultados.",
  ],
  notes: ["Objetivo genérico", "Tarefas, não conquistas", "Clichês sem evidência"],
};

const after = {
  score: 89,
  headline: "Analista de Atendimento | CRM • SLA • Fidelização de clientes",
  bullets: [
    "Atendi em média 60 clientes/dia por chat e telefone, com 94% de satisfação (meta: 85%).",
    "Automatizei relatórios semanais no Power BI, reduzindo o fechamento de 6 h para 30 min.",
    "Criei um roteiro de retenção que recuperou [X%] dos clientes que pediam cancelamento.",
  ],
  notes: ["Título com palavras-chave", "Resultados mensuráveis", "Marcador para seu dado real"],
};

function renderMarks(text: string) {
  return text.split(/(\[[^\]]+\])/g).map((part, i) =>
    /^\[[^\]]+\]$/.test(part) ? (
      <mark key={i} className="fill-mark">
        {part}
      </mark>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

export function BeforeAfter() {
  const [showAfter, setShowAfter] = useState(false);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto) return;
    const id = window.setInterval(() => setShowAfter((v) => !v), 4200);
    return () => window.clearInterval(id);
  }, [auto]);

  const data = showAfter ? after : before;
  const tone = showAfter ? "text-emerald-300" : "text-danger-400";
  const ring = showAfter ? "#34d399" : "#ff6b81";
  const pct = data.score / 100;

  return (
    <div className="relative">
      <div className="mb-6 flex justify-center">
        <div role="tablist" aria-label="Comparar antes e depois" className="glass inline-flex rounded-full p-1">
          {[
            { key: false, label: "Antes" },
            { key: true, label: "Depois" },
          ].map((tab) => (
            <button
              key={tab.label}
              role="tab"
              aria-selected={showAfter === tab.key}
              onClick={() => {
                setAuto(false);
                setShowAfter(tab.key);
              }}
              className={`relative rounded-full px-6 py-2 text-sm font-medium transition-colors ${
                showAfter === tab.key ? "text-white" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {showAfter === tab.key ? (
                <motion.span
                  layoutId="ba-pill"
                  className="absolute inset-0 -z-10 rounded-full bg-gradient-to-b from-prime-400 to-prime-600 shadow-glow"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              ) : null}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative mx-auto max-w-3xl">
        <div
          aria-hidden
          className={`absolute -inset-6 -z-10 rounded-[2.5rem] blur-3xl transition-colors duration-1000 ${
            showAfter ? "bg-emerald-400/10" : "bg-danger-400/10"
          }`}
        />
        <div className="glass-strong relative overflow-hidden rounded-[2rem] p-6 md:p-10">
          <div className="flex items-start justify-between gap-6">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Exemplo ilustrativo</p>
              <p className="mt-2 font-display text-2xl font-semibold text-white">Mariana Alves</p>
              <AnimatePresence mode="wait">
                <motion.p
                  key={data.headline}
                  initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
                  transition={{ duration: 0.35 }}
                  className={`mt-1 text-sm md:text-[0.95rem] ${showAfter ? "text-prime-200" : "text-slate-400 italic"}`}
                >
                  {data.headline}
                </motion.p>
              </AnimatePresence>
            </div>
            <div className="relative shrink-0" aria-label={`Score ${data.score} de 100`}>
              <svg viewBox="0 0 80 80" className="size-20 -rotate-90">
                <circle cx="40" cy="40" r="34" fill="none" stroke="rgb(255 255 255 / 0.08)" strokeWidth="7" />
                <motion.circle
                  cx="40"
                  cy="40"
                  r="34"
                  fill="none"
                  stroke={ring}
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 34}
                  animate={{ strokeDashoffset: 2 * Math.PI * 34 * (1 - pct), stroke: ring }}
                  transition={{ duration: 1, ease: [0.2, 0.7, 0.2, 1] }}
                />
              </svg>
              <span className={`absolute inset-0 flex flex-col items-center justify-center font-display text-xl font-semibold ${tone}`}>
                {data.score}
                <span className="text-[0.55rem] font-medium uppercase tracking-wider text-slate-500">score</span>
              </span>
            </div>
          </div>

          <div className="mt-8 border-t border-white/[0.07] pt-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Experiência profissional</p>
            <p className="mt-3 text-sm font-medium text-slate-200">Atendimento ao Cliente — Loja Exemplo · 2021 – Atual</p>
            <ul className="mt-4 space-y-3">
              <AnimatePresence mode="popLayout" initial={false}>
                {data.bullets.map((b, i) => (
                  <motion.li
                    key={b}
                    layout
                    initial={{ opacity: 0, x: showAfter ? 18 : -18, filter: "blur(6px)" }}
                    animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, x: showAfter ? -18 : 18, filter: "blur(6px)" }}
                    transition={{ duration: 0.45, delay: i * 0.08 }}
                    className="flex gap-3 text-sm leading-relaxed text-slate-300 md:text-[0.95rem]"
                  >
                    <span
                      className={`mt-2 size-1.5 shrink-0 rounded-full ${showAfter ? "bg-emerald-300 shadow-[0_0_10px_#34d399]" : "bg-danger-400/80"}`}
                    />
                    <span>{renderMarks(b)}</span>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            {data.notes.map((note) => (
              <span
                key={note}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                  showAfter
                    ? "border-emerald-400/30 bg-emerald-400/[0.07] text-emerald-200"
                    : "border-danger-400/30 bg-danger-400/[0.07] text-red-200"
                }`}
              >
                {showAfter ? <Sparkles className="size-3.5" /> : <TriangleAlert className="size-3.5" />}
                {note}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
