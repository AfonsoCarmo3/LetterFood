"use client";

import { useEffect, useState } from "react";

/**
 * Current time, refreshed every `intervalMs` (default: one minute).
 * Returns null during server rendering and the first client render, so
 * time-dependent UI never causes a hydration mismatch.
 */
export function useNow(intervalMs = 60_000): Date | null {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, intervalMs);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, [intervalMs]);

  return now;
}
