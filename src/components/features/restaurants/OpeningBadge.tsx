"use client";

import { getOpeningStatus, type OpeningState } from "@/lib/openingStatus";
import type { OpeningPeriod } from "@/data/catalogData";
import { useNow } from "@/hooks/useNow";

const STYLES: Record<OpeningState, { dot: string; text: string }> = {
  open: { dot: "bg-[#00E054]", text: "text-[#00E054] border-[#00E054]/40" },
  "closing-soon": {
    dot: "bg-[#FFB800]",
    text: "text-[#FFB800] border-[#FFB800]/40",
  },
  "opening-soon": {
    dot: "bg-[#FFB800]",
    text: "text-[#FFB800] border-[#FFB800]/40",
  },
  closed: { dot: "bg-red-500", text: "text-red-400 border-red-500/40" },
};

/** Live open / opening soon / closing soon / closed pill, from the real current time. */
export function OpeningBadge({
  schedule,
  className = "",
}: {
  schedule: OpeningPeriod[];
  className?: string;
}) {
  const now = useNow();
  if (!now) return null;
  const status = getOpeningStatus(schedule, now);
  const style = STYLES[status.state];

  return (
    <span
      data-state={status.state}
      className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2 py-1 rounded-md border bg-black/65 backdrop-blur-sm ${style.text} ${className}`}
    >
      <span className="relative flex h-2 w-2">
        {status.state !== "closed" && (
          <span
            className={`absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping ${style.dot}`}
          />
        )}
        <span className={`relative inline-flex h-2 w-2 rounded-full ${style.dot}`} />
      </span>
      {status.label}
    </span>
  );
}
