"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { mainNav } from "@/lib/site";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const [lastPath, setLastPath] = useState(pathname);

  // Fecha o menu móvel ao trocar de página (ajuste de estado durante o render).
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    const raf = requestAnimationFrame(onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6 md:pt-5">
      <div
        className={`relative mx-auto flex h-14 max-w-6xl items-center justify-between rounded-full px-4 transition-all duration-500 md:h-16 md:px-6 ${
          scrolled ? "glass-strong shadow-[0_20px_60px_-30px_rgb(0_0_0/0.9)]" : "glass"
        }`}
      >
        {/* brilho azul atrás do menu, como um "halo" */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-prime-400/70 to-transparent"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-24 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-prime-500/15 blur-3xl"
        />

        <Logo />

        <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
          {mainNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-3.5 py-2 text-sm text-slate-300 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/criar-curriculo"
            className="hidden rounded-full px-3.5 py-2 text-sm text-slate-300 transition-colors hover:text-white md:inline-flex"
          >
            Criar do zero
          </Link>
          <ButtonLink href="/analise-de-curriculo" size="sm" className="px-3.5 sm:px-4">
            <span className="sm:hidden">Analisar</span>
            <span className="hidden sm:inline">Analisar grátis</span>
            <ArrowUpRight className="size-4" />
          </ButtonLink>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex size-10 items-center justify-center rounded-full text-slate-200 hover:bg-white/[0.07] lg:hidden"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div id="mobile-menu" className="glass-strong mx-auto mt-2 max-w-6xl rounded-3xl p-3 lg:hidden">
          <nav aria-label="Menu móvel" className="flex flex-col">
            {mainNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-2xl px-4 py-3 text-[0.95rem] text-slate-200 hover:bg-white/[0.06]"
              >
                {item.label}
              </Link>
            ))}
            <Link href="/criar-curriculo" className="rounded-2xl px-4 py-3 text-[0.95rem] text-slate-200 hover:bg-white/[0.06]">
              Criar currículo do zero
            </Link>
            <ButtonLink href="/analise-de-curriculo" className="mt-2">
              Analisar meu currículo grátis
            </ButtonLink>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
