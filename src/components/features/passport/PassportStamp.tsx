"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Lock } from "lucide-react";
import type { CityStamp, Region } from "@/lib/passport";

export const REGION_COLORS: Record<Region, string> = {
  Norte: "#FF6B4A",
  Centro: "#40BCF4",
  Lisboa: "#FFB800",
  Alentejo: "#E58E4F",
  Algarve: "#00E054",
  Ilhas: "#B98CFF",
};

function hash(value: string): number {
  let h = 0;
  for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) >>> 0;
  return h;
}

interface PassportStampProps {
  stamp: CityStamp;
  /** Freshly earned since the last visit: plays the "thump" of a rubber stamp. */
  isNew?: boolean;
  index?: number;
  /** Hide the dish names under the stamp (small previews). */
  compact?: boolean;
}

/** Round rubber-stamp for a city; locked stamps suggest the dish that unlocks them. */
export function PassportStamp({
  stamp,
  isNew = false,
  index = 0,
  compact = false,
}: PassportStampProps) {
  const reduceMotion = useReducedMotion();
  const color = REGION_COLORS[stamp.region];
  const tilt = (hash(stamp.city) % 25) - 12;

  if (!stamp.unlocked) {
    return (
      <Link
        href={`/pratos/${stamp.suggestion.id}`}
        className="group relative flex flex-col items-center text-center"
        aria-label={`${stamp.city}: carimbo por ganhar. Prova ${stamp.suggestion.name}.`}
      >
        <span className="w-[104px] h-[104px] rounded-full border-2 border-dashed border-white/15 flex flex-col items-center justify-center text-zinc-600 group-hover:border-white/35 group-hover:text-zinc-400 transition-colors">
          <Lock className="w-5 h-5 mb-1" />
          <span className="text-[11px] font-bold uppercase tracking-wider px-2 leading-tight">
            {stamp.city}
          </span>
        </span>
        <span className="mt-2 text-[11px] text-zinc-500 group-hover:text-zinc-300 leading-snug max-w-[130px] transition-colors">
          Prova <span className="text-zinc-300">{stamp.suggestion.name}</span>
        </span>
      </Link>
    );
  }

  const label = `${stamp.city}: carimbo ganho, ${stamp.tasted.length} ${
    stamp.tasted.length === 1 ? "prato provado" : "pratos provados"
  }`;

  return (
    <div className="relative flex flex-col items-center text-center" aria-label={label} role="img">
      <motion.span
        initial={isNew && !reduceMotion ? { scale: 2.4, opacity: 0, rotate: tilt - 25 } : false}
        animate={{ scale: 1, opacity: 1, rotate: tilt }}
        transition={
          isNew
            ? { type: "spring", stiffness: 420, damping: 16, delay: 0.25 + index * 0.18 }
            : { duration: 0 }
        }
        className="relative w-[104px] h-[104px] rounded-full flex items-center justify-center"
        style={{ color }}
      >
        {/* Double ring + scalloped edge, like rubber ink */}
        <span
          className="absolute inset-0 rounded-full border-[3px] opacity-90"
          style={{ borderColor: color }}
        />
        <span
          className="absolute inset-[7px] rounded-full border border-dashed opacity-70"
          style={{ borderColor: color }}
        />
        <span
          className="absolute inset-0 rounded-full opacity-[0.12]"
          style={{ backgroundColor: color }}
        />
        <span className="relative flex flex-col items-center px-2 leading-none">
          <span className="text-[8px] font-bold uppercase tracking-[0.2em] opacity-80">
            {stamp.region}
          </span>
          <span className="mt-1 text-[13px] font-black uppercase tracking-wide leading-tight">
            {stamp.city}
          </span>
          <span className="mt-1 text-[9px] font-semibold opacity-80">
            ★ {stamp.tasted.length} {stamp.tasted.length === 1 ? "prato" : "pratos"}
          </span>
        </span>
        {isNew && !reduceMotion && (
          <motion.span
            initial={{ scale: 0.6, opacity: 0.7 }}
            animate={{ scale: 1.6, opacity: 0 }}
            transition={{ duration: 0.7, delay: 0.3 + index * 0.18 }}
            className="absolute inset-0 rounded-full border-2"
            style={{ borderColor: color }}
          />
        )}
      </motion.span>
      {!compact && (
        <span className="mt-2 text-[11px] text-zinc-400 leading-snug max-w-[130px] line-clamp-2">
          {stamp.tasted.map((d) => d.name).join(", ")}
        </span>
      )}
    </div>
  );
}
