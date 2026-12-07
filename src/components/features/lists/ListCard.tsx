"use client";

import Image from "next/image";
import { Heart, Layers, Star } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { MOTION_DURATION, MOTION_EASE } from "@/components/motion/tokens";
import { FALLBACK_CATEGORY_IMAGE } from "@/data/categoryImages";
import { getDishImage } from "@/data/dishImages";
import type { DishItem } from "@/types/homepage";

interface ListCardProps {
  title: string;
  subtitle?: string;
  authorName: string;
  authorInitials: string;
  /** Dishes in display order; the first three make the fanned cover. */
  dishes: DishItem[];
  likes?: { count: number; liked: boolean; onToggle: () => void };
  badge?: string;
  onOpen: () => void;
}

/** Card used by both community lists and the user's own lists (same look, same behaviour). */
export function ListCard({
  title,
  subtitle,
  authorName,
  authorInitials,
  dishes,
  likes,
  badge,
  onOpen,
}: ListCardProps) {
  const reduceMotion = useReducedMotion();
  const covers = dishes.slice(0, 3);
  const average = dishes.length
    ? dishes.reduce((sum, d) => sum + (d.rating ?? 0), 0) / dishes.length
    : null;

  return (
    <motion.article
      onClick={onOpen}
      role="button"
      tabIndex={0}
      aria-label={`Abrir lista ${title}`}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen();
        }
      }}
      whileHover={reduceMotion ? undefined : "hover"}
      className="group h-full flex flex-col rounded-[22px] bg-[#242328] border border-white/10 hover:border-[#FF6B4A]/50 p-5 transition-colors duration-300 shadow-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
    >
      {/* Fanned 3-poster stack */}
      <div className="relative h-[170px] sm:h-[185px] flex items-center justify-center mb-5 overflow-hidden rounded-2xl bg-gradient-to-b from-black/40 to-black/10 border border-white/5">
        {(covers.length ? covers : [null]).map((dish, idx, all) => {
          const pos = all.length === 1 ? 1 : idx === 0 ? 0 : idx === 1 ? 1 : 2;
          const baseRotate = pos === 0 ? -9 : pos === 2 ? 9 : 0;
          const baseX = pos === 0 ? -40 : pos === 2 ? 40 : 0;
          return (
            <motion.div
              key={dish?.id ?? "empty"}
              variants={{
                hover: {
                  rotate: pos === 0 ? -15 : pos === 2 ? 15 : 0,
                  x: pos === 0 ? -56 : pos === 2 ? 56 : 0,
                  y: pos === 1 ? -8 : -2,
                },
              }}
              transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
              style={{ rotate: baseRotate, x: baseX, zIndex: pos === 1 ? 20 : 10 }}
              className="absolute w-[96px] sm:w-[104px] aspect-[2/3] rounded-lg overflow-hidden border border-white/20 shadow-2xl bg-zinc-900"
            >
              <Image
                src={dish ? getDishImage(dish) : FALLBACK_CATEGORY_IMAGE}
                alt={dish?.name ?? ""}
                fill
                className="object-cover"
                sizes="104px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            </motion.div>
          );
        })}
        {badge && (
          <span className="absolute top-2.5 left-2.5 z-30 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md bg-[#FF6B4A] text-white">
            {badge}
          </span>
        )}
        {average !== null && (
          <span className="absolute top-2.5 right-2.5 z-30 flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-md bg-black/70 border border-[#00E054]/40 text-white">
            <Star className="w-3.5 h-3.5 fill-[#00E054] text-[#00E054]" />
            {average.toFixed(1)}
          </span>
        )}
      </div>

      <h3 className="text-base sm:text-lg font-semibold text-white group-hover:text-[#FF6B4A] transition-colors line-clamp-1">
        {title}
      </h3>
      {subtitle && <p className="text-xs text-zinc-400 line-clamp-2 mt-1">{subtitle}</p>}

      <div className="flex items-center justify-between mt-auto pt-4 text-xs text-zinc-400">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-6 h-6 rounded-full bg-zinc-700 border border-white/20 flex items-center justify-center shrink-0">
            <span className="text-[9px] font-bold text-white">{authorInitials}</span>
          </div>
          <span className="text-zinc-300 font-medium truncate">{authorName}</span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-zinc-400" />
            {dishes.length}
          </span>
          {likes && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                likes.onToggle();
              }}
              aria-pressed={likes.liked}
              aria-label={likes.liked ? "Deixar de gostar da lista" : "Gostar da lista"}
              className={`flex items-center gap-1 cursor-pointer transition-colors ${
                likes.liked ? "text-[#FF6B4A]" : "hover:text-white"
              }`}
            >
              <Heart
                className={`w-3.5 h-3.5 text-[#FF6B4A] ${likes.liked ? "fill-[#FF6B4A]" : "fill-[#FF6B4A]/20"}`}
              />
              {likes.count}
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
