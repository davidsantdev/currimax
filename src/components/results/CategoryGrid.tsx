"use client";

import { CATEGORY_KEYS, CATEGORY_META, scoreBand } from "@/lib/ai/meta";
import type { Diagnosis } from "@/lib/ai/schemas";
import { bandColor } from "./ScoreGauge";
import { useCountUp } from "./useCountUp";

function CategoryCard({ label, weight, score, comment, delay }: { label: string; weight: number; score: number; comment: string; delay: number }) {
  const value = useCountUp(score, 1200, delay);
  const color = bandColor[scoreBand(score).tone];
  return (
    <div className="glass rounded-3xl p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-white">{label}</p>
          <p className="text-[11px] text-slate-500">peso {Math.round(weight * 100)}%</p>
        </div>
        <span className="font-display text-2xl font-semibold tabular-nums" style={{ color }}>
          {value}
        </span>
      </div>
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
        <div
          className="h-full rounded-full"
          style={{ width: `${value}%`, background: `linear-gradient(90deg, ${color}88, ${color})`, boxShadow: `0 0 12px ${color}88` }}
        />
      </div>
      <p className="mt-3 text-sm leading-relaxed text-slate-400">{comment}</p>
    </div>
  );
}

export function CategoryGrid({ diagnosis }: { diagnosis: Diagnosis }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {CATEGORY_KEYS.map((key, i) => (
        <CategoryCard
          key={key}
          label={CATEGORY_META[key].label}
          weight={CATEGORY_META[key].weight}
          score={diagnosis.categories[key].score}
          comment={diagnosis.categories[key].comment}
          delay={400 + i * 120}
        />
      ))}
    </div>
  );
}
