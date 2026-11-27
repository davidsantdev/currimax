"use client";

import Link from "next/link";
import { useEffect } from "react";
import { RotateCcw } from "lucide-react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <p className="font-display text-5xl font-semibold text-gradient">Ops.</p>
      <h1 className="mt-4 text-2xl font-semibold">Algo saiu do esperado</h1>
      <p className="mt-3 max-w-md text-slate-400">Tente de novo em instantes. Se você estava no meio de uma análise, ela continua salva no seu link.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-b from-prime-400 to-prime-600 px-6 text-sm font-semibold text-white"
        >
          <RotateCcw className="size-4" /> Tentar novamente
        </button>
        <Link href="/" className="inline-flex h-11 items-center rounded-full border border-white/15 px-6 text-sm text-white hover:bg-white/[0.06]">
          Ir para o início
        </Link>
      </div>
    </main>
  );
}
