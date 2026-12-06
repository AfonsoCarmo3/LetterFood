import type { OpeningPeriod } from "@/data/catalogData";

export type OpeningState = "open" | "closing-soon" | "opening-soon" | "closed";

export interface OpeningStatus {
  state: OpeningState;
  label: string;
}

/** Minutes before opening/closing in which the badge turns yellow. */
export const SOON_WINDOW_MINUTES = 60;

const DAY = 24 * 60;

function toMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

/** Converts a period on a given weekday into absolute minutes of the week. */
function periodRanges(periods: OpeningPeriod[]): { start: number; end: number }[] {
  const ranges: { start: number; end: number }[] = [];
  for (const period of periods) {
    const open = toMinutes(period.open);
    let close = toMinutes(period.close);
    if (close <= open) close += DAY; // closes at or after midnight
    for (const day of period.days) {
      ranges.push({ start: day * DAY + open, end: day * DAY + close });
    }
  }
  return ranges;
}

/**
 * Real-time status of a restaurant from its weekly schedule:
 * open (green), closing soon / opening soon (yellow) or closed (red).
 */
export function getOpeningStatus(periods: OpeningPeriod[], now: Date = new Date()): OpeningStatus {
  const week = 7 * DAY;
  const current = now.getDay() * DAY + now.getHours() * 60 + now.getMinutes();
  const ranges = periodRanges(periods);

  // Check this week and the wrap-around from last week (e.g. Saturday until 01:00).
  for (const { start, end } of ranges) {
    for (const shift of [0, -week, week]) {
      const s = start + shift;
      const e = end + shift;
      if (current >= s && current < e) {
        const left = e - current;
        return left <= SOON_WINDOW_MINUTES
          ? { state: "closing-soon", label: `Fecha dentro de ${left} min` }
          : { state: "open", label: "Aberto agora" };
      }
    }
  }

  let nextOpening = Infinity;
  for (const { start } of ranges) {
    for (const shift of [0, week]) {
      const wait = start + shift - current;
      if (wait > 0 && wait < nextOpening) nextOpening = wait;
    }
  }
  if (nextOpening <= SOON_WINDOW_MINUTES) {
    return { state: "opening-soon", label: `Abre dentro de ${nextOpening} min` };
  }
  return { state: "closed", label: "Fechado" };
}
