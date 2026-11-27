"use client";

import { useId, useState, type ReactNode } from "react";
import { Plus, X } from "lucide-react";

const inputBase =
  "w-full rounded-2xl border border-white/10 bg-ink-950/60 px-4 text-sm text-slate-100 placeholder:text-slate-500 transition focus:border-prime-400/60 focus:outline-none focus:ring-4 focus:ring-prime-500/15";

export function Field({
  label,
  hint,
  optional,
  error,
  children,
  id,
}: {
  label: string;
  hint?: ReactNode;
  optional?: boolean;
  error?: string | null;
  children: ReactNode;
  id: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="flex items-baseline gap-2 text-sm font-medium text-slate-200">
        {label}
        {optional ? <span className="text-xs font-normal text-slate-500">(opcional)</span> : null}
      </label>
      {children}
      {error ? <p className="text-xs text-red-300">{error}</p> : hint ? <p className="text-xs leading-relaxed text-slate-500">{hint}</p> : null}
    </div>
  );
}

export function TextInput({
  label,
  value,
  onChange,
  placeholder,
  optional,
  hint,
  error,
  type = "text",
  maxLength = 160,
  inputMode,
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  optional?: boolean;
  hint?: ReactNode;
  error?: string | null;
  type?: string;
  maxLength?: number;
  inputMode?: "text" | "email" | "tel" | "url" | "numeric";
  autoComplete?: string;
}) {
  const id = useId();
  return (
    <Field label={label} optional={optional} hint={hint} error={error} id={id}>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        inputMode={inputMode}
        autoComplete={autoComplete}
        aria-invalid={!!error}
        className={`${inputBase} h-12`}
      />
    </Field>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  placeholder,
  optional,
  hint,
  rows = 4,
  maxLength = 3000,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  optional?: boolean;
  hint?: ReactNode;
  rows?: number;
  maxLength?: number;
}) {
  const id = useId();
  return (
    <Field label={label} optional={optional} hint={hint} id={id}>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        maxLength={maxLength}
        className={`${inputBase} resize-y py-3 leading-relaxed`}
      />
    </Field>
  );
}

export function SelectInput({
  label,
  value,
  onChange,
  options,
  optional,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  optional?: boolean;
}) {
  const id = useId();
  return (
    <Field label={label} optional={optional} id={id}>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={`${inputBase} h-12 appearance-none`}>
        <option value="">Selecione…</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </Field>
  );
}

/** Formata "032021" → "03/2021" enquanto a pessoa digita. */
export function formatMonthYear(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 6);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function TagInput({
  label,
  values,
  onChange,
  placeholder,
  suggestions = [],
  max = 40,
}: {
  label: string;
  values: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
  suggestions?: string[];
  max?: number;
}) {
  const id = useId();
  const [draft, setDraft] = useState("");
  const add = (raw: string) => {
    const items = raw
      .split(/[,;\n]/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && s.length <= 60);
    if (!items.length) return;
    const next = [...values];
    for (const item of items) if (!next.some((v) => v.toLowerCase() === item.toLowerCase())) next.push(item);
    onChange(next.slice(0, max));
    setDraft("");
  };
  const open = suggestions.filter((s) => !values.some((v) => v.toLowerCase() === s.toLowerCase())).slice(0, 10);
  return (
    <Field label={label} id={id} hint="Pressione Enter ou vírgula para adicionar.">
      <div className={`${inputBase} flex min-h-12 flex-wrap items-center gap-2 py-2`}>
        {values.map((v) => (
          <span key={v} className="inline-flex items-center gap-1 rounded-full bg-prime-500/20 px-3 py-1 text-xs text-prime-100 ring-1 ring-prime-400/30">
            {v}
            <button type="button" onClick={() => onChange(values.filter((x) => x !== v))} aria-label={`Remover ${v}`} className="text-prime-200 hover:text-white">
              <X className="size-3" />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={draft}
          onChange={(e) => {
            const v = e.target.value;
            if (/[,;]/.test(v)) add(v);
            else setDraft(v);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add(draft);
            } else if (e.key === "Backspace" && !draft && values.length) {
              onChange(values.slice(0, -1));
            }
          }}
          onBlur={() => add(draft)}
          placeholder={values.length ? "" : placeholder}
          className="min-w-[10rem] flex-1 bg-transparent py-1 text-sm outline-none placeholder:text-slate-500"
        />
      </div>
      {open.length ? (
        <div className="mt-2 flex flex-wrap gap-2">
          <span className="text-xs text-slate-500">Sugestões para a sua área:</span>
          {open.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => add(s)}
              className="inline-flex items-center gap-1 rounded-full border border-white/10 px-2.5 py-0.5 text-xs text-slate-300 hover:border-prime-400/40 hover:text-white"
            >
              <Plus className="size-3" /> {s}
            </button>
          ))}
        </div>
      ) : null}
    </Field>
  );
}
