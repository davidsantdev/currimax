"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { BriefcaseBusiness, ChevronDown, ClipboardPaste, FileText, FileUp, ImageIcon, ShieldCheck, Sparkles, X } from "lucide-react";
import { TURNSTILE_SITE_KEY, Turnstile } from "@/components/security/Turnstile";
import { NeuralScan } from "./NeuralScan";
import { RecentAnalyses } from "./RecentAnalyses";
import { useAnalysisRun } from "./useAnalysisRun";

const ACCEPT = ".pdf,.docx,.txt,.md,.png,.jpg,.jpeg,.webp,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,image/png,image/jpeg,image/webp";
const MAX_BYTES = 4 * 1024 * 1024;
const MIN_TEXT = 120;

function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

/** Fotos de celular costumam ser grandes: reduzimos no navegador antes de enviar. */
async function prepareFile(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.size < 1.5 * 1024 * 1024) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 2200 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.86));
    if (!blob) return file;
    return new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.jpg`, { type: "image/jpeg" });
  } catch {
    return file;
  }
}

function fileIcon(file: File): "image" | "doc" {
  return file.type.startsWith("image/") ? "image" : "doc";
}

export function UploadForm({ criteria, researchers }: { criteria: number; researchers: number }) {
  const [tab, setTab] = useState<"file" | "text">("file");
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [role, setRole] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [cfToken, setCfToken] = useState<string | null>(null);
  const [cfNonce, setCfNonce] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastRun = useRef<{ body: FormData; label: string } | null>(null);
  const { state, start, reset } = useAnalysisRun();
  const ids = { role: useId(), jd: useId(), text: useId() };

  const overlay = state.status !== "idle";

  useEffect(() => {
    if (!overlay) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [overlay]);

  const pick = (f: File | null | undefined) => {
    setError(null);
    if (!f) return;
    if (!/\.(pdf|docx|txt|md|png|jpe?g|webp)$/i.test(f.name)) {
      setError("Formato não suportado. Envie PDF, DOCX, TXT ou uma foto (PNG/JPG/WEBP).");
      return;
    }
    if (f.size > 12 * 1024 * 1024) {
      setError("Arquivo muito grande. O limite é 4 MB (fotos são comprimidas automaticamente).");
      return;
    }
    setFile(f);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (tab === "file" && !file) {
      setError("Escolha o arquivo do seu currículo.");
      return;
    }
    if (tab === "text" && text.trim().length < MIN_TEXT) {
      setError("Cole o currículo completo (o texto está curto demais para uma boa análise).");
      return;
    }
    if (TURNSTILE_SITE_KEY && !cfToken) {
      setError("Confirme a verificação de segurança logo acima do botão.");
      return;
    }
    const body = new FormData();
    let label = role.trim() || "Currículo colado";
    if (tab === "file" && file) {
      setPreparing(true);
      const prepared = await prepareFile(file);
      setPreparing(false);
      if (prepared.size > MAX_BYTES) {
        setError("Arquivo muito grande. O limite é 4 MB. Tente exportar o PDF novamente ou envie um DOCX.");
        return;
      }
      body.append("file", prepared);
      label = role.trim() || file.name;
    } else {
      body.append("text", text);
    }
    body.append("targetRole", role.trim());
    body.append("jobDescription", jobDescription.trim());
    body.append("company_website", honeypot);
    if (cfToken) body.append("cf_token", cfToken);
    lastRun.current = { body, label };
    void start(body, label);
    // O token anti-robô é de uso único: prepara um novo widget para a próxima tentativa.
    setCfToken(null);
    setCfNonce((n) => n + 1);
  };

  const iconKind = file ? fileIcon(file) : "upload";

  return (
    <>
      <form onSubmit={onSubmit} className="glass-strong border-gradient relative mx-auto w-full max-w-3xl rounded-[2rem] p-5 shadow-glow md:p-8" noValidate>
        <div role="tablist" aria-label="Como enviar" className="mb-5 inline-flex rounded-full border border-white/10 bg-white/[0.03] p-1">
          {[
            { key: "file" as const, label: "Enviar arquivo", icon: FileUp },
            { key: "text" as const, label: "Colar texto", icon: ClipboardPaste },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => {
                setTab(t.key);
                setError(null);
              }}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all ${
                tab === t.key ? "bg-white/10 text-white shadow-inner" : "text-slate-400 hover:text-white"
              }`}
            >
              <t.icon className="size-4" /> {t.label}
            </button>
          ))}
        </div>

        {tab === "file" ? (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              pick(e.dataTransfer.files?.[0]);
            }}
            className={`relative flex min-h-56 flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-10 text-center transition-all duration-300 ${
              dragging
                ? "border-neon-300 bg-neon-400/[0.06] shadow-[inset_0_0_60px_-10px_rgb(34_225_255/0.4)]"
                : file
                  ? "border-prime-400/40 bg-prime-500/[0.05]"
                  : "border-white/15 bg-white/[0.02] hover:border-white/25"
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPT}
              className="sr-only"
              aria-label="Escolher arquivo do currículo"
              onChange={(e) => pick(e.target.files?.[0])}
            />
            <span
              className={`relative inline-flex size-16 items-center justify-center rounded-2xl ring-1 ring-white/10 ${
                file ? "bg-gradient-to-br from-prime-500/40 to-neon-400/20" : "bg-white/[0.04]"
              }`}
            >
              {iconKind === "image" ? (
                <ImageIcon className="size-7 text-prime-200" />
              ) : iconKind === "doc" ? (
                <FileText className="size-7 text-prime-200" />
              ) : (
                <FileUp className="size-7 text-prime-200" />
              )}
              {!file ? <span className="absolute inset-0 animate-pulse-glow rounded-2xl ring-1 ring-neon-400/30" /> : null}
            </span>
            {file ? (
              <div className="mt-5 flex flex-col items-center gap-1">
                <p className="max-w-[18rem] truncate font-medium text-white">{file.name}</p>
                <p className="text-xs text-slate-400">{formatBytes(file.size)} · pronto para análise</p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="rounded-full border border-white/15 px-4 py-1.5 text-xs text-slate-200 hover:bg-white/[0.06]"
                  >
                    Trocar arquivo
                  </button>
                  <button
                    type="button"
                    onClick={() => setFile(null)}
                    className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs text-slate-400 hover:text-white"
                  >
                    <X className="size-3.5" /> Remover
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className="mt-5 text-lg font-medium text-white">Arraste seu currículo aqui</p>
                <p className="mt-1 text-sm text-slate-400">
                  ou{" "}
                  <button type="button" onClick={() => inputRef.current?.click()} className="font-medium text-neon-300 underline-offset-4 hover:underline">
                    clique para escolher
                  </button>
                </p>
                <p className="mt-4 text-xs text-slate-500">PDF, Word (DOCX), TXT ou foto · até 4 MB</p>
              </>
            )}
          </div>
        ) : (
          <div>
            <label htmlFor={ids.text} className="sr-only">
              Texto do currículo
            </label>
            <textarea
              id={ids.text}
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={10}
              placeholder="Cole aqui o texto completo do seu currículo…"
              className="min-h-56 w-full resize-y rounded-3xl border border-white/10 bg-ink-950/60 px-5 py-4 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-prime-400/60 focus:outline-none focus:ring-4 focus:ring-prime-500/15"
            />
            <p className="mt-1.5 text-right text-xs text-slate-500">{text.trim().length.toLocaleString("pt-BR")} caracteres</p>
          </div>
        )}

        <div className="mt-5">
          <label htmlFor={ids.role} className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-200">
            <BriefcaseBusiness className="size-4 text-prime-300" />
            Para qual cargo ou área você quer ser contratado?
            <span className="text-xs font-normal text-slate-500">(recomendado)</span>
          </label>
          <input
            id={ids.role}
            value={role}
            onChange={(e) => setRole(e.target.value)}
            maxLength={120}
            placeholder="Ex.: Analista de Marketing, Vendedor, Desenvolvedor Front-end"
            className="h-12 w-full rounded-2xl border border-white/10 bg-ink-950/60 px-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-prime-400/60 focus:outline-none focus:ring-4 focus:ring-prime-500/15"
          />
        </div>

        <details className="group mt-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4 py-3">
          <summary className="flex cursor-pointer items-center justify-between text-sm text-slate-300">
            <span>Tem uma vaga específica? Cole a descrição <span className="text-slate-500">(opcional)</span></span>
            <ChevronDown className="size-4 text-slate-500 transition-transform group-open:rotate-180" />
          </summary>
          <label htmlFor={ids.jd} className="sr-only">
            Descrição da vaga
          </label>
          <textarea
            id={ids.jd}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            rows={5}
            maxLength={12000}
            placeholder="Cole os requisitos e atividades da vaga. A IA vai alinhar seu currículo às palavras-chave dela."
            className="mt-3 w-full resize-y rounded-xl border border-white/10 bg-ink-950/60 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-prime-400/60 focus:outline-none"
          />
        </details>

        {/* honeypot anti-bot (invisível para humanos) */}
        <div aria-hidden className="absolute -left-[9999px] top-0 h-0 w-0 overflow-hidden">
          <label>
            Website
            <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
          </label>
        </div>

        {error ? (
          <p role="alert" className="mt-4 rounded-2xl border border-danger-400/30 bg-danger-400/[0.08] px-4 py-3 text-sm text-red-200">
            {error}
          </p>
        ) : null}

        <Turnstile key={cfNonce} onToken={setCfToken} />

        <button
          type="submit"
          disabled={preparing || overlay}
          className="group relative mt-6 inline-flex h-14 w-full items-center justify-center gap-2.5 overflow-hidden rounded-full bg-gradient-to-b from-prime-400 to-prime-600 text-base font-semibold text-white shadow-[0_14px_50px_-12px_rgb(99_102_241/1),inset_0_1px_0_rgb(255_255_255/0.25)] transition-all hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
        >
          <span aria-hidden className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />
          <Sparkles className="size-5" />
          {preparing ? "Preparando arquivo…" : "Analisar meu currículo"}
        </button>

        <p className="mt-4 flex items-start justify-center gap-2 text-center text-xs leading-relaxed text-slate-500">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-aqua-400" />
          <span>
            Diagnóstico gratuito. Ao continuar, você concorda com os{" "}
            <Link href="/termos" className="underline underline-offset-2 hover:text-slate-300">
              Termos de uso
            </Link>{" "}
            e a{" "}
            <Link href="/privacidade" className="underline underline-offset-2 hover:text-slate-300">
              Política de privacidade
            </Link>
            .
          </span>
        </p>
      </form>

      <RecentAnalyses />

      {overlay ? (
        <NeuralScan
          state={state}
          mode="upload"
          criteria={criteria}
          researchers={researchers}
          fileLabel={tab === "file" && file ? file.name : "texto colado"}
          onRetry={() => {
            // Com anti-robô ativo, o token anterior já foi usado: volta ao formulário.
            if (TURNSTILE_SITE_KEY) reset();
            else if (lastRun.current) void start(lastRun.current.body, lastRun.current.label);
          }}
          onClose={reset}
        />
      ) : null}
    </>
  );
}
