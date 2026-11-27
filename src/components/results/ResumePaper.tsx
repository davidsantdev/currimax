"use client";

import { Plus, X } from "lucide-react";
import type { KeyboardEvent, ReactNode } from "react";
import { RESUME_SECTIONS, RESUME_SECTION_LABEL, type ResumeSection } from "@/lib/ai/meta";
import type { Resume } from "@/lib/ai/schemas";

export type DeepPartial<T> = T extends Array<infer U> ? Array<DeepPartial<U>> : T extends object ? { [K in keyof T]?: DeepPartial<T[K]> } : T;
export type PartialResume = DeepPartial<Resume>;

/** Destaca marcadores [X%] que o candidato precisa completar. */
export function renderMarks(text: string | null | undefined): ReactNode {
  if (!text) return null;
  const parts = text.split(/(\[[^\]]{1,60}\])/g);
  return parts.map((part, i) =>
    /^\[[^\]]{1,60}\]$/.test(part) ? (
      <mark key={i} className="fill-mark" title="Complete com o seu dado real">
        {part}
      </mark>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

function Editable({
  value,
  editing,
  onCommit,
  className = "",
  multiline = false,
  placeholder = "",
}: {
  value: string | null | undefined;
  editing: boolean;
  onCommit?: (v: string) => void;
  className?: string;
  multiline?: boolean;
  placeholder?: string;
}) {
  if (!editing || !onCommit) return <span className={className}>{renderMarks(value)}</span>;
  return (
    <span
      role="textbox"
      aria-multiline={multiline}
      tabIndex={0}
      contentEditable
      suppressContentEditableWarning
      data-placeholder={placeholder}
      className={`${className} rounded-[3px] outline-none ring-1 ring-indigo-200 transition-shadow hover:ring-indigo-300 focus:bg-indigo-50/70 focus:ring-2 focus:ring-indigo-400 empty:before:text-slate-400 empty:before:content-[attr(data-placeholder)]`}
      onBlur={(e) => onCommit(e.currentTarget.innerText.replace(/\s+\n/g, "\n").trim())}
      onKeyDown={(e: KeyboardEvent<HTMLSpanElement>) => {
        if (!multiline && e.key === "Enter") {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
    >
      {value ?? ""}
    </span>
  );
}

function SectionTitle({ section, active }: { section: ResumeSection; active: boolean }) {
  return (
    <h3 className="mb-3 mt-7 flex items-center gap-2 border-b border-slate-200 pb-1.5 font-sans text-[11px] font-bold uppercase tracking-[0.18em] text-indigo-700">
      {RESUME_SECTION_LABEL[section]}
      {active ? (
        <span className="inline-flex items-center gap-1.5 text-[10px] font-medium normal-case tracking-normal text-indigo-500">
          <span className="size-1.5 animate-ping rounded-full bg-indigo-500" />
          escrevendo…
        </span>
      ) : null}
    </h3>
  );
}

type Updater = (mutate: (draft: Resume) => void) => void;

export function ResumePaper({
  resume,
  editing = false,
  update,
  activeSection = null,
}: {
  resume: PartialResume;
  editing?: boolean;
  update?: Updater;
  activeSection?: ResumeSection | "header" | null;
}) {
  const edit = editing && !!update;
  const set = (fn: (d: Resume) => void) => update?.(fn);
  const order = (resume.section_order?.filter((s): s is ResumeSection => !!s && RESUME_SECTIONS.includes(s as ResumeSection)) ??
    []) as ResumeSection[];
  const sections: ResumeSection[] = order.length ? order : ["summary", "experience", "education", "skills", "languages", "certifications", "projects", "additional"];
  const contact = resume.contact ?? {};
  const contactItems: Array<{ key: keyof NonNullable<Resume["contact"]>; value: string | null | undefined }> = [
    { key: "email", value: contact.email },
    { key: "phone", value: contact.phone },
    { key: "location", value: contact.location },
    { key: "linkedin", value: contact.linkedin },
    { key: "website", value: contact.website },
  ];

  const has = (s: ResumeSection) => {
    switch (s) {
      case "summary":
        return !!resume.summary;
      case "experience":
        return !!resume.experience?.length;
      case "education":
        return !!resume.education?.length;
      case "skills":
        return !!resume.skills?.length;
      case "languages":
        return !!resume.languages?.length;
      case "certifications":
        return !!resume.certifications?.length;
      case "projects":
        return !!resume.projects?.length;
      case "additional":
        return !!resume.additional?.length;
    }
  };

  return (
    <article className="relative mx-auto w-full max-w-[52rem] rounded-[6px] bg-white px-7 py-9 font-sans text-[13.5px] leading-[1.6] text-slate-700 shadow-[0_40px_120px_-30px_rgb(0_0_0/0.85)] sm:px-12 sm:py-12">
      <header>
        <h2 className="font-display text-[26px] font-semibold leading-tight tracking-tight text-slate-900 sm:text-[30px]">
          <Editable value={resume.full_name} editing={edit} onCommit={(v) => set((d) => void (d.full_name = v))} placeholder="Seu nome" />
          {activeSection === "header" ? <span className="ml-1 inline-block h-6 w-0.5 animate-blink bg-indigo-500 align-middle" /> : null}
        </h2>
        {resume.headline !== undefined ? (
          <p className="mt-1 text-[14.5px] font-medium text-indigo-700">
            <Editable value={resume.headline} editing={edit} onCommit={(v) => set((d) => void (d.headline = v))} placeholder="Título profissional" />
          </p>
        ) : null}
        <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[12.5px] text-slate-500">
          {contactItems
            .filter((c) => c.value || edit)
            .map((c, i, arr) => (
              <span key={c.key} className="inline-flex items-center gap-3">
                <Editable
                  value={c.value ?? ""}
                  editing={edit}
                  placeholder={c.key}
                  onCommit={(v) =>
                    set((d) => {
                      d.contact[c.key] = v || null;
                    })
                  }
                />
                {i < arr.length - 1 ? <span className="text-slate-300">·</span> : null}
              </span>
            ))}
        </p>
      </header>

      {sections.filter(has).map((section) => (
        <section key={section}>
          <SectionTitle section={section} active={activeSection === section} />

          {section === "summary" ? (
            <p className="text-slate-700">
              <Editable value={resume.summary} editing={edit} multiline onCommit={(v) => set((d) => void (d.summary = v))} />
            </p>
          ) : null}

          {section === "experience"
            ? resume.experience?.map((exp, i) => (
                <div key={i} className="mb-4 break-inside-avoid">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <p className="font-semibold text-slate-900">
                      <Editable value={exp?.role} editing={edit} onCommit={(v) => set((d) => void (d.experience[i]!.role = v))} placeholder="Cargo" />
                      {exp?.company !== undefined ? (
                        <>
                          <span className="font-normal text-slate-400"> — </span>
                          <Editable value={exp.company} editing={edit} onCommit={(v) => set((d) => void (d.experience[i]!.company = v))} placeholder="Empresa" />
                        </>
                      ) : null}
                      {exp?.location ? <span className="font-normal text-slate-500"> · {exp.location}</span> : null}
                    </p>
                    {exp?.start !== undefined ? (
                      <p className="text-[12px] tabular-nums text-slate-500">
                        <Editable value={exp.start} editing={edit} onCommit={(v) => set((d) => void (d.experience[i]!.start = v))} />
                        {exp.end !== undefined ? (
                          <>
                            {" – "}
                            <Editable value={exp.end} editing={edit} onCommit={(v) => set((d) => void (d.experience[i]!.end = v))} />
                          </>
                        ) : null}
                      </p>
                    ) : null}
                  </div>
                  <ul className="mt-1.5 space-y-1">
                    {exp?.bullets?.map((b, j) => (
                      <li key={j} className="group/bullet relative flex gap-2.5 pl-0.5">
                        <span className="mt-[0.6em] size-1 shrink-0 rounded-full bg-slate-500" />
                        <span className="flex-1">
                          <Editable value={b} editing={edit} multiline onCommit={(v) => set((d) => void (d.experience[i]!.bullets[j] = v))} />
                        </span>
                        {edit ? (
                          <button
                            type="button"
                            onClick={() => set((d) => void d.experience[i]!.bullets.splice(j, 1))}
                            className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded text-slate-400 opacity-60 hover:bg-red-50 hover:text-red-500 group-hover/bullet:opacity-100"
                            aria-label="Remover item"
                          >
                            <X className="size-3.5" />
                          </button>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                  {edit ? (
                    <button
                      type="button"
                      onClick={() => set((d) => void d.experience[i]!.bullets.push("Nova conquista: verbo de ação + contexto + resultado"))}
                      className="mt-1.5 inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[12px] font-medium text-indigo-600 hover:bg-indigo-50"
                    >
                      <Plus className="size-3.5" /> adicionar item
                    </button>
                  ) : null}
                </div>
              ))
            : null}

          {section === "education"
            ? resume.education?.map((ed, i) => (
                <div key={i} className="mb-2.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <p className="font-semibold text-slate-900">
                      <Editable value={ed?.degree} editing={edit} onCommit={(v) => set((d) => void (d.education[i]!.degree = v))} />
                      {ed?.institution !== undefined ? (
                        <>
                          <span className="font-normal text-slate-400"> — </span>
                          <span className="font-normal">
                            <Editable value={ed.institution} editing={edit} onCommit={(v) => set((d) => void (d.education[i]!.institution = v))} />
                          </span>
                        </>
                      ) : null}
                    </p>
                    {ed?.period ? (
                      <p className="text-[12px] tabular-nums text-slate-500">
                        <Editable value={ed.period} editing={edit} onCommit={(v) => set((d) => void (d.education[i]!.period = v || null))} />
                      </p>
                    ) : null}
                  </div>
                  {ed?.details ? (
                    <p className="text-[12.5px] text-slate-500">
                      <Editable value={ed.details} editing={edit} onCommit={(v) => set((d) => void (d.education[i]!.details = v || null))} />
                    </p>
                  ) : null}
                </div>
              ))
            : null}

          {section === "skills" ? (
            <div className="space-y-1">
              {resume.skills?.map((g, i) => (
                <p key={i}>
                  <span className="font-semibold text-slate-900">
                    <Editable value={g?.group} editing={edit} onCommit={(v) => set((d) => void (d.skills[i]!.group = v))} />:
                  </span>{" "}
                  <Editable
                    value={(g?.items ?? []).filter(Boolean).join(", ")}
                    editing={edit}
                    onCommit={(v) =>
                      set((d) => {
                        d.skills[i]!.items = v.split(",").map((x) => x.trim()).filter(Boolean);
                      })
                    }
                  />
                </p>
              ))}
            </div>
          ) : null}

          {section === "languages" ? (
            <p>
              {resume.languages?.map((l, i, arr) => (
                <span key={i}>
                  <span className="font-semibold text-slate-900">
                    <Editable value={l?.language} editing={edit} onCommit={(v) => set((d) => void (d.languages[i]!.language = v))} />
                  </span>
                  {l?.level !== undefined ? (
                    <>
                      {" — "}
                      <Editable value={l.level} editing={edit} onCommit={(v) => set((d) => void (d.languages[i]!.level = v))} />
                    </>
                  ) : null}
                  {i < arr.length - 1 ? <span className="mx-2 text-slate-300">·</span> : null}
                </span>
              ))}
            </p>
          ) : null}

          {section === "certifications" ? (
            <ul className="space-y-1">
              {resume.certifications?.map((c, i) => (
                <li key={i} className="flex gap-2.5">
                  <span className="mt-[0.6em] size-1 shrink-0 rounded-full bg-slate-500" />
                  <span>
                    <Editable value={c?.name} editing={edit} onCommit={(v) => set((d) => void (d.certifications[i]!.name = v))} />
                    {c?.issuer ? <span className="text-slate-500"> — {c.issuer}</span> : null}
                    {c?.year ? <span className="text-slate-500"> ({c.year})</span> : null}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}

          {section === "projects"
            ? resume.projects?.map((p, i) => (
                <div key={i} className="mb-2">
                  <p className="font-semibold text-slate-900">
                    <Editable value={p?.name} editing={edit} onCommit={(v) => set((d) => void (d.projects[i]!.name = v))} />
                    {p?.link ? <span className="font-normal text-slate-500"> · {p.link}</span> : null}
                  </p>
                  <p>
                    <Editable value={p?.description} editing={edit} multiline onCommit={(v) => set((d) => void (d.projects[i]!.description = v))} />
                  </p>
                </div>
              ))
            : null}

          {section === "additional" ? (
            <ul className="space-y-1">
              {resume.additional?.map((a, i) => (
                <li key={i} className="flex gap-2.5">
                  <span className="mt-[0.6em] size-1 shrink-0 rounded-full bg-slate-500" />
                  <span className="flex-1">
                    <Editable value={a} editing={edit} multiline onCommit={(v) => set((d) => void (d.additional[i] = v))} />
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ))}
    </article>
  );
}
