"use client";

import { useState, useSyncExternalStore } from "react";
import { CircleCheck, X } from "lucide-react";

const noop = () => () => {};

/** Aviso exibido após "Excluir meus dados" (?dados=excluidos), sem tornar a página dinâmica. */
export function DeletedNotice() {
  const deleted = useSyncExternalStore(
    noop,
    () => new URLSearchParams(window.location.search).get("dados") === "excluidos",
    () => false,
  );
  const [closed, setClosed] = useState(false);
  if (!deleted || closed) return null;
  return (
    <div role="status" className="fixed bottom-5 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-md -translate-x-1/2">
      <div className="glass-strong flex items-center gap-3 rounded-2xl border border-emerald-400/30 px-4 py-3 text-sm text-emerald-100 shadow-glow">
        <CircleCheck className="size-5 shrink-0 text-emerald-300" />
        <span className="flex-1">Seus dados foram excluídos definitivamente.</span>
        <button type="button" onClick={() => setClosed(true)} aria-label="Fechar aviso" className="text-emerald-200/70 hover:text-white">
          <X className="size-4" />
        </button>
      </div>
    </div>
  );
}
