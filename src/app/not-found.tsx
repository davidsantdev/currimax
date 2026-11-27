import Link from "next/link";
import { LogoMark } from "@/components/brand/Logo";

export default function NotFound() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-6 text-center">
      <div aria-hidden className="absolute left-1/2 top-1/3 -z-10 h-[26rem] w-[44rem] -translate-x-1/2 rounded-full bg-prime-500/20 blur-[140px]" />
      <LogoMark className="size-14" />
      <p className="mt-8 font-display text-7xl font-semibold text-gradient">404</p>
      <h1 className="mt-4 text-2xl font-semibold md:text-3xl">Esta página não existe (ou expirou)</h1>
      <p className="mt-3 max-w-md text-slate-400">
        Se você procurava um diagnóstico, ele pode ter sido excluído ou o link pode estar incompleto.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="inline-flex h-11 items-center rounded-full bg-gradient-to-b from-prime-400 to-prime-600 px-6 text-sm font-semibold text-white">
          Ir para o início
        </Link>
        <Link href="/analise-de-curriculo" className="inline-flex h-11 items-center rounded-full border border-white/15 px-6 text-sm text-white hover:bg-white/[0.06]">
          Analisar um currículo
        </Link>
      </div>
    </main>
  );
}
