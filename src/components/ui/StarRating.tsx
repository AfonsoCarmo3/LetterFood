"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Star } from "lucide-react";

export const RATING_LABELS: Record<number, string> = {
  0.5: "Péssimo",
  1: "Muito fraco",
  1.5: "Fraco",
  2: "Abaixo da média",
  2.5: "Razoável",
  3: "Bom",
  3.5: "Muito bom",
  4: "Ótimo",
  4.5: "Excelente",
  5: "Obra-prima!",
};

function fillFor(value: number, star: number): number {
  return Math.min(Math.max(value - star + 1, 0), 1);
}

interface StarDisplayProps {
  value: number;
  size?: "xs" | "sm" | "md";
  className?: string;
}

const DISPLAY_SIZES = { xs: "w-3 h-3", sm: "w-4 h-4", md: "w-5 h-5" };

/** Read-only stars with half-star precision. */
export function StarDisplay({ value, size = "sm", className = "" }: StarDisplayProps) {
  const sizeClass = DISPLAY_SIZES[size];
  return (
    <span
      className={`inline-flex items-center gap-0.5 ${className}`}
      role="img"
      aria-label={`${value} de 5 estrelas`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} className={`relative block ${sizeClass}`}>
          <Star className={`absolute inset-0 ${sizeClass} fill-zinc-700/40 text-zinc-600`} />
          <span
            className="absolute inset-y-0 left-0 overflow-hidden"
            style={{ width: `${fillFor(value, star) * 100}%` }}
          >
            <Star className={`${sizeClass} fill-[#00E054] text-[#00E054]`} />
          </span>
        </span>
      ))}
    </span>
  );
}

interface StarRatingInputProps {
  value: number;
  onChange: (value: number) => void;
  size?: "md" | "lg";
  /** Shows the word for the hovered/selected rating ("Excelente"). */
  showLabel?: boolean;
  label?: string;
}

/**
 * Interactive 5-star input with half stars: hover previews the value (left half
 * of a star = .5), click selects it with a small pop, clicking the same value clears.
 */
export function StarRatingInput({
  value,
  onChange,
  size = "lg",
  showLabel = true,
  label = "Classificação",
}: StarRatingInputProps) {
  const [hover, setHover] = useState<number | null>(null);
  const [popKey, setPopKey] = useState(0);
  const reduceMotion = useReducedMotion();
  const shown = hover ?? value;
  const box = size === "lg" ? "w-9 h-9" : "w-7 h-7";

  const select = (next: number) => {
    onChange(next === value ? 0 : next);
    setPopKey((k) => k + 1);
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div
        role="group"
        aria-label={`${label}: ${value} de 5 estrelas`}
        className="flex items-center gap-1"
        onMouseLeave={() => setHover(null)}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const fill = fillFor(shown, star);
          const isPopping = !reduceMotion && popKey > 0 && value >= star - 0.5;
          return (
            <span key={star} className={`relative block ${box}`}>
              {/* Only the star artwork re-mounts to replay the pop; the buttons stay (focus is kept). */}
              <motion.span
                key={isPopping ? popKey : 0}
                initial={isPopping ? { scale: 0.6, rotate: -15 } : false}
                animate={{ scale: 1, rotate: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 500,
                  damping: 14,
                  delay: isPopping ? (star - 1) * 0.05 : 0,
                }}
                className={`absolute inset-0 block ${box}`}
              >
                <Star
                  className={`absolute inset-0 ${box} fill-transparent text-zinc-600 transition-colors`}
                />
                <span
                  className="absolute inset-y-0 left-0 overflow-hidden transition-[width] duration-100"
                  style={{ width: `${fill * 100}%` }}
                >
                  <Star className={`${box} fill-[#00E054] text-[#00E054]`} />
                </span>
              </motion.span>
              {/* Two hit areas per star: left half = .5, right half = whole star. */}
              <button
                type="button"
                aria-label={`Classificar com ${star - 0.5} estrelas`}
                onMouseEnter={() => setHover(star - 0.5)}
                onFocus={() => setHover(star - 0.5)}
                onBlur={() => setHover(null)}
                onClick={() => select(star - 0.5)}
                className="absolute inset-y-0 left-0 w-1/2 cursor-pointer bg-transparent [-webkit-tap-highlight-color:transparent] outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E054]"
              />
              <button
                type="button"
                aria-label={`Classificar com ${star} ${star === 1 ? "estrela" : "estrelas"}`}
                aria-pressed={value >= star}
                onMouseEnter={() => setHover(star)}
                onFocus={() => setHover(star)}
                onBlur={() => setHover(null)}
                onClick={() => select(star)}
                className="absolute inset-y-0 right-0 w-1/2 cursor-pointer bg-transparent [-webkit-tap-highlight-color:transparent] outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E054]"
              />
            </span>
          );
        })}
      </div>
      {/* Fixed-height line under the stars: long words never push the stars around. */}
      {showLabel && (
        <span
          className="h-5 text-sm font-semibold whitespace-nowrap text-[#00E054]"
          aria-live="polite"
        >
          {shown > 0 ? (
            <>
              {shown.toFixed(1)} <span className="text-zinc-500">·</span> {RATING_LABELS[shown]}
            </>
          ) : (
            <span className="font-normal text-zinc-500">Passa o rato para escolher</span>
          )}
        </span>
      )}
    </div>
  );
}
