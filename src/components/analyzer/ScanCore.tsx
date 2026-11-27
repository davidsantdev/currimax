"use client";

/** Núcleo da animação: anel de progresso com órbitas e um "orbe" pulsante. */
export function ScanCore({
  percent,
  title,
  detail,
  complete,
}: {
  percent: number;
  title: string;
  detail: string;
  complete: boolean;
}) {
  const r = 118;
  const c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(100, percent));

  return (
    <div className="relative flex flex-col items-center">
      <div className="relative size-[19rem] md:size-[22rem]">
        {/* halo */}
        <div
          aria-hidden
          className={`absolute inset-10 rounded-full blur-3xl transition-all duration-1000 ${
            complete ? "scale-125 bg-emerald-400/40" : "animate-pulse-glow bg-prime-500/30"
          }`}
        />
        {/* órbitas */}
        <svg viewBox="0 0 300 300" className="absolute inset-0 h-full w-full animate-spin-slow" aria-hidden>
          <circle cx="150" cy="150" r="146" fill="none" stroke="rgb(129 137 255 / 0.18)" strokeWidth="1" strokeDasharray="2 10" />
          <circle cx="150" cy="4" r="3" fill="#74f3ff" />
        </svg>
        <svg viewBox="0 0 300 300" className="absolute inset-3 h-[calc(100%-1.5rem)] w-[calc(100%-1.5rem)] animate-spin-rev" aria-hidden>
          <circle cx="150" cy="150" r="140" fill="none" stroke="rgb(34 225 255 / 0.22)" strokeWidth="1" strokeDasharray="40 18 6 18" />
          <circle cx="290" cy="150" r="2.5" fill="#a5b0ff" />
        </svg>

        {/* anel de progresso */}
        <svg viewBox="0 0 300 300" className="absolute inset-0 h-full w-full -rotate-90">
          <defs>
            <linearGradient id="scan-ring" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#a5b0ff" />
              <stop offset="55%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#22e1ff" />
            </linearGradient>
            <filter id="scan-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <circle cx="150" cy="150" r={r} fill="none" stroke="rgb(255 255 255 / 0.06)" strokeWidth="10" />
          <circle
            cx="150"
            cy="150"
            r={r}
            fill="none"
            stroke={complete ? "#34d399" : "url(#scan-ring)"}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={c}
            filter="url(#scan-glow)"
            // Sem transição CSS no offset: o valor já é atualizado ~9x/s pelo relógio da animação
            // (transições reiniciadas a cada atualização podem "travar" no valor inicial).
            style={{ strokeDashoffset: c * (1 - p / 100), transition: "stroke 600ms" }}
          />
          {/* marcas */}
          {Array.from({ length: 60 }).map((_, i) => {
            const a = (i / 60) * Math.PI * 2;
            const inner = i % 5 === 0 ? 96 : 100;
            return (
              <line
                key={i}
                x1={150 + Math.cos(a) * inner}
                y1={150 + Math.sin(a) * inner}
                x2={150 + Math.cos(a) * 104}
                y2={150 + Math.sin(a) * 104}
                stroke={i / 60 <= p / 100 ? "rgb(165 176 255 / 0.7)" : "rgb(255 255 255 / 0.1)"}
                strokeWidth={i % 5 === 0 ? 1.6 : 1}
              />
            );
          })}
        </svg>

        {/* orbe central */}
        <div className="absolute inset-[5.5rem] rounded-full md:inset-[6.4rem]">
          <div
            className={`absolute inset-0 rounded-full transition-all duration-700 ${
              complete
                ? "bg-[radial-gradient(circle_at_35%_30%,#d1fae5,#34d399_45%,#065f46_100%)] shadow-[0_0_80px_10px_rgb(52_211_153/0.55)]"
                : "bg-[radial-gradient(circle_at_35%_30%,#e0e7ff,#6366f1_42%,#1e1b4b_100%)] shadow-[0_0_80px_6px_rgb(99_102_241/0.55)]"
            }`}
          />
          <div className="absolute inset-0 animate-spin-slow rounded-full bg-[conic-gradient(from_0deg,transparent,rgb(116_243_255/0.35),transparent_40%)] mix-blend-screen" />
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-4xl font-semibold tabular-nums text-white drop-shadow md:text-5xl">
              {Math.round(p)}
              <span className="text-xl text-white/70">%</span>
            </span>
          </div>
        </div>
      </div>

      <div className="mt-6 flex min-h-[4.5rem] flex-col items-center text-center" aria-live="polite">
        <p className="font-display text-xl font-semibold text-white md:text-2xl">{title}</p>
        <p className="mt-1.5 text-sm text-slate-400">
          <span className={complete ? "" : "shimmer-text"}>{detail}</span>
        </p>
      </div>
    </div>
  );
}
