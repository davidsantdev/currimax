"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Check, ClipboardCopy, Download, FileText, Loader2, Pencil, Save, Sparkles, TriangleAlert } from "lucide-react";
import type { Resume } from "@/lib/ai/schemas";
import { countPlaceholders, fileSafeName, resumeToText } from "@/lib/client/resume-text";
import { ResumePaper, renderMarks } from "./ResumePaper";

function CopyButton({ text, label = "Copiar" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1800);
        } catch {
          /* sem permissão */
        }
      }}
      className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300 hover:bg-white/[0.06] hover:text-white"
    >
      {copied ? <Check className="size-3.5 text-emerald-300" /> : <ClipboardCopy className="size-3.5" />}
      {copied ? "Copiado" : label}
    </button>
  );
}

export function ResumeReady({
  analysisId,
  initialResume,
  previousScore,
  demo,
}: {
  analysisId: string;
  initialResume: Resume;
  previousScore: number;
  demo: boolean;
}) {
  const [resume, setResume] = useState<Resume>(initialResume);
  const [editing, setEditing] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [pdfBusy, setPdfBusy] = useState(false);
  const [docxBusy, setDocxBusy] = useState(false);
  const placeholders = useMemo(() => countPlaceholders(resume), [resume]);
  const plain = useMemo(() => resumeToText(resume), [resume]);

  const update = (mutate: (draft: Resume) => void) => {
    setResume((prev) => {
      const next = structuredClone(prev);
      mutate(next);
      return next;
    });
    setDirty(true);
    setSaving("idle");
  };

  const save = async () => {
    setSaving("saving");
    try {
      const res = await fetch(`/api/analyses/${analysisId}/resume`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume }),
      });
      setSaving(res.ok ? "saved" : "error");
      if (res.ok) setDirty(false);
    } catch {
      setSaving("error");
    }
  };

  const confirmPlaceholders = () =>
    placeholders === 0 ||
    window.confirm(
      `Ainda há ${placeholders} campo${placeholders > 1 ? "s" : ""} destacado${placeholders > 1 ? "s" : ""} em amarelo para você completar. Baixar mesmo assim?`,
    );

  const saveBlob = (blob: Blob, extension: "pdf" | "docx") => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Curriculo-${fileSafeName(resume.full_name)}.${extension}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 5000);
  };

  const downloadPdf = async () => {
    if (!confirmPlaceholders()) return;
    setPdfBusy(true);
    try {
      const [{ pdf }, { ResumePdfDocument }] = await Promise.all([import("@react-pdf/renderer"), import("./ResumePdf")]);
      saveBlob(await pdf(<ResumePdfDocument resume={resume} />).toBlob(), "pdf");
    } finally {
      setPdfBusy(false);
    }
  };

  const downloadDocx = async () => {
    if (!confirmPlaceholders()) return;
    setDocxBusy(true);
    try {
      const { resumeToDocxBlob } = await import("./ResumeDocx");
      saveBlob(await resumeToDocxBlob(resume), "docx");
    } finally {
      setDocxBusy(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="min-w-0">
        <div className="glass sticky top-3 z-20 mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
          <div className="flex items-center gap-2 text-sm">
            <Sparkles className="size-4 text-neon-300" />
            <span className="font-medium text-white">Seu novo currículo</span>
            {dirty ? <span className="text-xs text-amber-200">· alterações não salvas</span> : null}
            {saving === "saved" ? <span className="text-xs text-emerald-300">· salvo</span> : null}
            {saving === "error" ? <span className="text-xs text-red-300">· erro ao salvar</span> : null}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm transition-colors ${
                editing ? "border-prime-400/60 bg-prime-500/20 text-white" : "border-white/10 text-slate-200 hover:bg-white/[0.06]"
              }`}
            >
              <Pencil className="size-4" /> {editing ? "Concluir edição" : "Editar"}
            </button>
            {dirty ? (
              <button
                type="button"
                onClick={save}
                disabled={saving === "saving"}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-3.5 text-sm text-emerald-200 hover:bg-emerald-400/20"
              >
                {saving === "saving" ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} Salvar
              </button>
            ) : null}
            <CopyButton text={plain} label="Copiar texto" />
            <button
              type="button"
              onClick={downloadDocx}
              disabled={docxBusy}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/10 px-3.5 text-sm text-slate-200 hover:bg-white/[0.06] disabled:opacity-70"
            >
              {docxBusy ? <Loader2 className="size-4 animate-spin" /> : <FileText className="size-4" />} Word
            </button>
            <button
              type="button"
              onClick={downloadPdf}
              disabled={pdfBusy}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-gradient-to-b from-prime-400 to-prime-600 px-4 text-sm font-semibold text-white shadow-[0_10px_30px_-10px_rgb(99_102_241/0.9)] hover:brightness-110 disabled:opacity-70"
            >
              {pdfBusy ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />} Baixar PDF
            </button>
          </div>
        </div>

        {placeholders > 0 ? (
          <p className="mb-5 flex items-start gap-2.5 rounded-2xl border border-warn-400/30 bg-warn-400/[0.08] px-4 py-3 text-sm text-amber-100">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" />
            <span>
              {placeholders > 1 ? (
                <>
                  Complete os <strong>{placeholders}</strong> campos
                </>
              ) : (
                <>
                  Complete o <strong>1</strong> campo
                </>
              )}{" "}
              <mark className="fill-mark">[assim]</mark> com seus dados reais — clique em “Editar” e substitua o texto. A IA nunca inventa
              números.
            </span>
          </p>
        ) : null}
        {demo ? (
          <p className="mb-5 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs text-slate-400">
            Modo demonstração: este currículo é ilustrativo. Configure <code>ANTHROPIC_API_KEY</code> para gerar a versão real com a IA.
          </p>
        ) : null}

        <ResumePaper resume={resume} editing={editing} update={update} />
      </div>

      <aside className="flex flex-col gap-5">
        <div className="glass rounded-3xl p-5">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Score de contratação</p>
          <div className="mt-3 flex items-center gap-3">
            <span className="font-display text-3xl font-semibold text-slate-400 line-through decoration-2">{previousScore}</span>
            <ArrowRight className="size-5 text-slate-500" />
            <span className="font-display text-5xl font-semibold text-emerald-300 drop-shadow-[0_0_18px_rgb(52_211_153/0.5)]">{resume.final_score}</span>
          </div>
          <p className="mt-2 text-xs text-slate-500">Estimativa pela rubrica, considerando os campos preenchidos.</p>
        </div>

        {resume.fill_in.length ? (
          <div className="glass rounded-3xl p-5">
            <p className="font-sans text-sm font-semibold text-white">Complete com seus dados</p>
            <ul className="mt-3 space-y-3">
              {resume.fill_in.map((f, i) => (
                <li key={i} className="text-sm leading-relaxed text-slate-400">
                  <mark className="fill-mark font-mono text-xs text-amber-100">{f.placeholder}</mark> <span>{f.hint}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="glass rounded-3xl p-5">
          <p className="font-sans text-sm font-semibold text-white">O que mudou (e por quê)</p>
          <ol className="mt-3 space-y-3">
            {resume.improvements.map((imp, i) => (
              <li key={i} className="flex gap-3">
                <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-prime-400 to-neon-400 text-[10px] font-bold text-white">
                  {i + 1}
                </span>
                <span className="text-sm leading-relaxed text-slate-400">
                  <strong className="font-semibold text-slate-200">{imp.title}.</strong> {imp.description}
                </span>
              </li>
            ))}
          </ol>
        </div>

        <div className="glass rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-2 font-sans text-sm font-semibold text-white">
              <span aria-hidden className="inline-flex size-4 items-center justify-center rounded-[4px] bg-sky-500 text-[9px] font-bold leading-none text-white">
                in
              </span>
              Para o seu LinkedIn
            </p>
          </div>
          <div className="mt-4 space-y-4">
            <div>
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-wider text-slate-500">Título</p>
                <CopyButton text={resume.linkedin.headline} />
              </div>
              <p className="mt-1.5 text-sm text-slate-200">{renderMarks(resume.linkedin.headline)}</p>
            </div>
            <div>
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-wider text-slate-500">Sobre</p>
                <CopyButton text={resume.linkedin.about} />
              </div>
              <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-300">{renderMarks(resume.linkedin.about)}</p>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
