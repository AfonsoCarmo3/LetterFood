"use client";

import Image from "next/image";
import { Eye, Bookmark, RotateCcw, Star } from "lucide-react";
import { getDishImage } from "@/data/dishImages";
import { useLetterFood } from "@/context/LetterFoodContext";
import { useToast } from "@/context/ToastContext";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import type { DishCategory } from "@/types/homepage";

/** "12 €" or "11,50 €". */
function formatPrice(value: number): string {
  return `${Number.isInteger(value) ? value : value.toFixed(2).replace(".", ",")} €`;
}

interface DishPosterProps {
  dishId?: string;
  name: string;
  restaurant: string;
  city: string;
  category: DishCategory;
  gradient?: string;
  rating?: number;
  /** Average price, shown discreetly next to the city (catalogue). */
  price?: number;
  showActionsOnHover?: boolean;
  className?: string;
}

export function DishPoster({
  dishId,
  name,
  restaurant,
  city,
  category,
  gradient = "from-[#2A313A] via-[#1B2127] to-[#11161B]",
  rating,
  price,
  showActionsOnHover = true,
  className = "",
}: DishPosterProps) {
  const {
    watchedIds,
    watchlistIds,
    wantToEatAgainIds,
    toggleWatched,
    toggleWatchlist,
    toggleWantToEatAgain,
  } = useLetterFood();
  const { showToast } = useToast();
  const { requireAuth } = useAuthGuard();
  /** Runs a personal action only for signed-in users (visitors go to /entrar). */
  const guarded = (e: React.MouseEvent, action: () => void) => {
    e.preventDefault();
    e.stopPropagation();
    if (!dishId) return;
    if (!requireAuth("Inicia sessão para guardar pratos.")) return;
    action();
  };

  const isWatched = dishId ? watchedIds.includes(dishId) : false;
  const isWatchlisted = dishId ? watchlistIds.includes(dishId) : false;
  const wantsToEatAgain = dishId ? wantToEatAgainIds.includes(dishId) : false;

  return (
    <div
      className={`relative w-full aspect-[2/3] rounded-[16px] lg:rounded-[18px] overflow-hidden bg-gradient-to-b ${gradient} border border-white/10 group-hover:border-white/30 group-hover:shadow-[0_8px_30px_rgb(0,0,0,0.5)] transition-all duration-300 flex flex-col justify-between p-3.5 sm:p-4 select-none ${className}`}
      style={{
        boxShadow: "inset 0 1px 1px 0 rgba(255, 255, 255, 0.08)",
      }}
    >
      {/* Category Background Image */}
      <Image
        src={getDishImage({ name, category, id: dishId })}
        alt={name}
        fill
        className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
      />
      {/* Cinematic Dark Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/25 pointer-events-none" />
      {/* Top Bar: Category pill & optional average rating */}
      <div className="flex items-center justify-between z-10">
        <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded bg-black/40 border border-white/10 text-zinc-300 backdrop-blur-sm">
          {category}
        </span>
        {rating && (
          <div
            className="flex items-center gap-1 bg-black/75 pl-1.5 pr-2 py-1 rounded-lg border border-[#00E054]/50 backdrop-blur-sm shadow-[0_0_18px_rgba(0,224,84,0.25)]"
            aria-label={`Média ${rating.toFixed(1)} de 5`}
          >
            <Star className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-[#00E054] fill-[#00E054]" />
            <span className="text-sm sm:text-[17px] leading-none font-extrabold text-white tabular-nums">
              {rating.toFixed(1)}
            </span>
          </div>
        )}
      </div>

      {/* Bottom Poster Info: Title & Restaurant */}
      <div className="z-10 flex flex-col">
        <h4 className="text-sm sm:text-base font-bold text-white tracking-tight line-clamp-2 leading-snug group-hover:text-[#FF6B4A] transition-colors">
          {name}
        </h4>
        {price !== undefined ? (
          <>
            <p className="text-[11px] sm:text-xs text-zinc-400 font-normal mt-0.5 truncate">
              {restaurant}
            </p>
            <p className="text-[11px] sm:text-xs font-normal truncate">
              <span className="text-zinc-400">{city}</span>
              <span className="text-zinc-300/60" title="Preço médio">
                {" "}
                &middot; ≈ {formatPrice(price)}
              </span>
            </p>
          </>
        ) : (
          <p className="text-[11px] sm:text-xs text-zinc-400 font-normal mt-0.5 truncate">
            {restaurant} &middot; <span className="text-zinc-500">{city}</span>
          </p>
        )}
      </div>

      {/* Letterboxd Action Overlay (Appears on card hover) */}
      {showActionsOnHover && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center gap-3 z-20">
          <div className="flex items-center gap-2">
            {isWatched ? (
              <>
                <button
                  type="button"
                  title="Já provei"
                  aria-label="Já provei"
                  aria-pressed="true"
                  onClick={(e) =>
                    guarded(e, () => {
                      toggleWatched(dishId!);
                      showToast(`${name} removido dos provados.`);
                    })
                  }
                  className="w-11 h-11 rounded-full flex items-center justify-center transition-colors border cursor-pointer bg-[#00E054] text-black border-[#00E054]"
                >
                  <Eye className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  title="Quero voltar a comer"
                  aria-label="Quero voltar a comer"
                  aria-pressed={wantsToEatAgain}
                  onClick={(e) =>
                    guarded(e, () => {
                      toggleWantToEatAgain(dishId!);
                      showToast(
                        wantsToEatAgain
                          ? `${name} removido de “Quero voltar a comer”.`
                          : `${name} guardado em “Quero voltar a comer”.`,
                      );
                    })
                  }
                  className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors border cursor-pointer ${
                    wantsToEatAgain
                      ? "bg-[#FF6B4A] text-white border-[#FF6B4A]"
                      : "bg-white/10 hover:bg-[#FF6B4A] hover:text-white text-white border-white/20"
                  }`}
                >
                  <RotateCcw className="w-5 h-5" />
                </button>
              </>
            ) : (
              <button
                type="button"
                title="Quero provar"
                aria-label="Quero provar"
                aria-pressed={isWatchlisted}
                onClick={(e) =>
                  guarded(e, () => {
                    toggleWatchlist(dishId!);
                    showToast(
                      isWatchlisted
                        ? `${name} removido de “Quero provar”.`
                        : `${name} guardado em “Quero provar”.`,
                    );
                  })
                }
                className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors border cursor-pointer ${
                  isWatchlisted
                    ? "bg-[#40BCF4] text-black border-[#40BCF4]"
                    : "bg-white/10 hover:bg-[#40BCF4] hover:text-black text-white border-white/20"
                }`}
              >
                <Bookmark className={`w-5 h-5 ${isWatchlisted ? "fill-black" : ""}`} />
              </button>
            )}
          </div>
          <span className="text-[11px] font-semibold text-zinc-100 px-2 text-center">
            {isWatched
              ? wantsToEatAgain
                ? "Quero voltar a comer"
                : "Já provei"
              : isWatchlisted
                ? "Guardado para provar"
                : "Quero provar"}
          </span>
        </div>
      )}
    </div>
  );
}
