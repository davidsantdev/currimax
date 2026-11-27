import Link from "next/link";
import { useId } from "react";
import { site } from "@/lib/site";

export function LogoMark({ className = "size-8" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`lg-${id}`} x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#a5b0ff" />
          <stop offset="0.55" stopColor="#6366f1" />
          <stop offset="1" stopColor="#22e1ff" />
        </linearGradient>
        <filter id={`gl-${id}`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="1.4" />
        </filter>
      </defs>
      <path
        d="M23.8 8.2A11 11 0 1 0 23.8 23.8"
        fill="none"
        stroke={`url(#lg-${id})`}
        strokeWidth="4.2"
        strokeLinecap="round"
        filter={`url(#gl-${id})`}
        opacity="0.55"
      />
      <path d="M23.8 8.2A11 11 0 1 0 23.8 23.8" fill="none" stroke={`url(#lg-${id})`} strokeWidth="3.6" strokeLinecap="round" />
      <path d="M24.4 10.6l1.35 3.25 3.25 1.35-3.25 1.35-1.35 3.25-1.35-3.25-3.25-1.35 3.25-1.35z" fill="#eafcff" />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`group inline-flex items-center gap-2.5 ${className}`} aria-label={`${site.name} — página inicial`}>
      <LogoMark className="size-8 transition-transform duration-500 group-hover:rotate-[-12deg]" />
      <span className="whitespace-nowrap font-display text-[1.05rem] font-semibold tracking-tight text-white">
        Currículo<span className="text-gradient"> Prime</span>
      </span>
    </Link>
  );
}
