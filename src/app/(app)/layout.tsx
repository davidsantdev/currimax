import Link from "next/link";
import { Logo } from "@/components/brand/Logo";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6 md:pt-4">
        <div className="glass-strong mx-auto flex h-14 max-w-7xl items-center justify-between rounded-full px-4 md:px-6">
          <Logo />
          <nav className="flex items-center gap-1 text-sm">
            <Link href="/analise-de-curriculo" className="rounded-full px-3.5 py-2 text-slate-300 hover:bg-white/[0.06] hover:text-white">
              Nova análise
            </Link>
            <Link href="/criar-curriculo" className="hidden rounded-full px-3.5 py-2 text-slate-300 hover:bg-white/[0.06] hover:text-white sm:inline-flex">
              Criar do zero
            </Link>
          </nav>
        </div>
      </header>
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[30rem] w-[70rem] -translate-x-1/2 rounded-full bg-prime-500/[0.12] blur-[140px]" />
        <div className="absolute bottom-0 right-0 h-[24rem] w-[40rem] rounded-full bg-neon-400/[0.05] blur-[140px]" />
      </div>
      <main id="conteudo">{children}</main>
    </>
  );
}
