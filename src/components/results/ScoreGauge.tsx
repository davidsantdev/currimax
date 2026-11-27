"use client";

import { scoreBand } from "@/lib/ai/meta";
import { useCountUp } from "./useCountUp";

export const bandColor: Record<ReturnType<typeof scoreBand>["tone"], string> = {
  danger: "#ff6b81",
  warn: "#ffb547",
  mid: "#facc15",
  good: "#34d399",
  great: "#22e1ff",
};

/** Medidor de 270° com contagem animada. */
export function ScoreGauge({ score, size = 240, label = "score de contratação" }: { score: number; size?: number; label?: string }) {
  const value = useCountUp(score, 1600, 250);
  const band = scoreBand(score);
  const color = bandColor[band.tone];
  const r = 92;
  const circumference = 2 * Math.PI * r;
  const arc = circumference * 0.75;
  const filled = arc * (value / 100);

  return (
    <div className="relative" style={{ width: size, height: size }} role="img" aria-label={`Score ${score} de 100 — ${band.label}`}>
      <div aria-hidden className="absolute inset-8 rounded-full blur-3xl" style={{ background: `${color}33` }} />
      <svg viewBox="0 0 220 220" className="relative h-full w-full rotate-[135deg]">
        <defs>
          <linearGradient id={`gauge-${band.tone}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.55" />
            <stop offset="100%" stopColor={color} />
          </linearGradient>
        </defs>
        <circle
          cx="110"
          cy="110"
          r={r}
          fill="none"
          stroke="rgb(255 255 255 / 0.07)"
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={`${arc} ${circumference}`}
        />
        <circle
          cx="110"
          cy="110"
          r={r}
          fill="none"
          stroke={`url(#gauge-${band.tone})`}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={`${filled} ${circumference}`}
          style={{ filter: `drop-shadow(0 0 10px ${color}aa)` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-6xl font-semibold tabular-nums text-white">{value}</span>
        <span className="max-w-[9rem] text-center text-[10px] uppercase leading-tight tracking-[0.14em] text-slate-500">{label}</span>
        <span
          className="mt-2 rounded-full px-3 py-1 text-xs font-semibold"
          style={{ color, background: `${color}1a`, boxShadow: `inset 0 0 0 1px ${color}55` }}
        >
          {band.label}
        </span>
      </div>
    </div>
  );
}
