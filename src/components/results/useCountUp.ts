"use client";

import { useEffect, useState } from "react";

/** Anima um número de 0 até `target` (easing suave). */
export function useCountUp(target: number, duration = 1400, delay = 0): number {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const startAt = performance.now() + (reduced ? 0 : delay);
    const total = reduced ? 1 : duration;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - startAt) / total));
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(target * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, delay]);
  return value;
}
