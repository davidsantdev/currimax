"use client";

import type { Severity } from "@/lib/ai/meta";

const markerColor: Record<Severity, string> = {
  critico: "bg-danger-400 shadow-[0_0_10px_#ff6b81]",
  alto: "bg-warn-400 shadow-[0_0_10px_#ffb547]",
  medio: "bg-prime-300 shadow-[0_0_10px_#a5b0ff]",
};

/** "Holograma" do documento sendo escaneado. */
export function DocHologram({
  lines,
  header,
  markers,
  highlights,
  scanning,
}: {
  lines: string[];
  header: string;
  markers: Map<number, Severity>;
  highlights: Set<number>;
  scanning: boolean;
}) {
  const skeleton = lines.length === 0;
  const rows = skeleton ? Array.from({ length: 22 }, (_, i) => i) : lines;

  return (
    <div className="relative [perspective:1200px]">
      <div className="relative h-[26rem] w-[18.5rem] [transform:rotateY(14deg)_rotateX(5deg)] [transform-style:preserve-3d]">
        <div className="absolute inset-0 overflow-hidden rounded-2xl border border-neon-400/25 bg-gradient-to-b from-ink-800/80 to-ink-900/80 shadow-[0_0_60px_-12px_rgb(34_225_255/0.35)] backdrop-blur">
          {/* cantos estilo HUD */}
          {["left-2 top-2 border-l border-t", "right-2 top-2 border-r border-t", "left-2 bottom-2 border-l border-b", "right-2 bottom-2 border-r border-b"].map(
            (pos) => (
              <span key={pos} aria-hidden className={`absolute size-4 border-neon-300/70 ${pos}`} />
            ),
          )}
          <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-3">
            <span className="truncate font-mono text-[10px] uppercase tracking-wider text-neon-200/80">{header}</span>
            <span className="flex gap-1">
              <span className="size-1.5 rounded-full bg-danger-400/70" />
              <span className="size-1.5 rounded-full bg-warn-400/70" />
              <span className="size-1.5 rounded-full bg-emerald-400/70" />
            </span>
          </div>

          <div className="relative px-5 py-4">
            {rows.map((row, i) => {
              const marker = markers.get(i);
              const highlight = highlights.has(i);
              return (
                <div key={i} className="relative flex h-[15px] items-center">
                  {marker ? (
                    <span className={`absolute -left-3 size-1.5 rounded-full ${markerColor[marker]}`} aria-hidden />
                  ) : null}
                  {skeleton ? (
                    <span
                      className="h-[5px] animate-pulse rounded-full bg-white/10"
                      style={{ width: `${35 + ((i * 37) % 55)}%`, animationDelay: `${(i % 7) * 120}ms` }}
                    />
                  ) : (
                    <span
                      className={`truncate font-mono text-[9.5px] leading-[15px] ${
                        highlight
                          ? "font-semibold text-neon-200"
                          : marker === "critico"
                            ? "text-red-200/90"
                            : marker
                              ? "text-amber-100/80"
                              : "text-slate-400/75"
                      }`}
                    >
                      {highlight ? <span className="mr-1 text-neon-400">[</span> : null}
                      {String(row)}
                      {highlight ? <span className="ml-1 text-neon-400">]</span> : null}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {scanning ? (
            <div aria-hidden className="pointer-events-none absolute inset-x-0 top-10 h-16 animate-scan">
              <div className="h-full bg-gradient-to-b from-transparent via-neon-400/15 to-neon-400/30" />
              <div className="h-px bg-neon-300 shadow-[0_0_18px_4px_rgb(34_225_255/0.7)]" />
            </div>
          ) : null}
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_3px,rgb(255_255_255/0.015)_3px,rgb(255_255_255/0.015)_4px)]" />
        </div>
      </div>
    </div>
  );
}
