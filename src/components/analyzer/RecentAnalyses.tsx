"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { ArrowUpRight, History } from "lucide-react";
import type { RecentAnalysis } from "@/lib/client/recent";

const KEY = "cp:recent-analyses";

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
}

function useRecentRaw() {
  return useSyncExternalStore(
    subscribe,
    () => {
      try {
        return window.localStorage.getItem(KEY) ?? "[]";
      } catch {
        return "[]";
      }
    },
    () => "[]",
  );
}

/** Últimas análises feitas neste navegador (o link do resultado é a chave de acesso). */
export function RecentAnalyses() {
  const raw = useRecentRaw();
  const list = useMemo<RecentAnalysis[]>(() => {
    try {
      const parsed = JSON.parse(raw) as RecentAnalysis[];
      return Array.isArray(parsed) ? parsed.slice(0, 5) : [];
    } catch {
      return [];
    }
  }, [raw]);

  if (!list.length) return null;
  return (
    <div className="mx-auto mt-8 w-full max-w-3xl">
      <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-500">
        <History className="size-3.5" /> Suas análises neste dispositivo
      </p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {list.map((item) => (
          <li key={item.id}>
            <Link
              href={`/resultado/${item.id}`}
              className="glass group flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm text-slate-300 hover:border-white/15 hover:text-white"
            >
              <span className="min-w-0">
                <span className="block truncate font-medium">{item.label}</span>
                <span className="text-xs text-slate-500">
                  {new Date(item.createdAt).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}
                </span>
              </span>
              <ArrowUpRight className="size-4 shrink-0 text-slate-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
