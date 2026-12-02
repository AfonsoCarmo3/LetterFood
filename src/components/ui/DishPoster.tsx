"use client";

import Image from "next/image";
import {
  Flame,
  Fish,
  Pizza,
  Soup,
  UtensilsCrossed,
  Eye,
  Heart,
  Bookmark,
  Star,
} from "lucide-react";
import { getCategoryImage } from "@/data/categoryImages";
import { useLetterFood } from "@/context/LetterFoodContext";
import type { DishCategory } from "@/types/homepage";

interface DishPosterProps {
  dishId?: string;
  name: string;
  restaurant: string;
  city: string;
  category: DishCategory;
  gradient?: string;
  accentColor?: string;
  rating?: number;
  showActionsOnHover?: boolean;
  className?: string;
}

function getCategoryIcon(category: DishCategory) {
  switch (category) {
    case "francesinha":
      return <Flame className="w-8 h-8 text-orange-400" />;
    case "sushi":
      return <Fish className="w-8 h-8 text-teal-400" />;
    case "pizza":
      return <Pizza className="w-8 h-8 text-amber-400" />;
    case "tradicional":
      return <Soup className="w-8 h-8 text-red-400" />;
    default:
      return <UtensilsCrossed className="w-8 h-8 text-zinc-300" />;
  }
}

export function DishPoster({
  dishId,
  name,
  restaurant,
  city,
  category,
  gradient = "from-[#2A313A] via-[#1B2127] to-[#11161B]",
  accentColor = "#FF6B4A",
  rating,
  showActionsOnHover = true,
  className = "",
}: DishPosterProps) {
  const { watchedIds, likedIds, watchlistIds, toggleWatched, toggleLiked, toggleWatchlist } =
    useLetterFood();

  const isWatched = dishId ? watchedIds.includes(dishId) : false;
  const isLiked = dishId ? likedIds.includes(dishId) : false;
  const isWatchlisted = dishId ? watchlistIds.includes(dishId) : false;

  return (
    <div
      className={`relative w-full aspect-[2/3] rounded-[16px] lg:rounded-[18px] overflow-hidden bg-gradient-to-b ${gradient} border border-white/10 group-hover:border-white/30 group-hover:shadow-[0_8px_30px_rgb(0,0,0,0.5)] transition-all duration-300 flex flex-col justify-between p-3.5 sm:p-4 select-none ${className}`}
      style={{
        boxShadow: "inset 0 1px 1px 0 rgba(255, 255, 255, 0.08)",
      }}
    >
      {/* Category Background Image */}
      <Image
        src={getCategoryImage(category)}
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
          <div className="flex items-center gap-1 bg-black/50 px-1.5 py-0.5 rounded border border-white/10 backdrop-blur-sm">
            <Star className="w-3 h-3 text-[#00E054] fill-[#00E054]" />
            <span className="text-[11px] font-semibold text-white">{rating.toFixed(1)}</span>
          </div>
        )}
      </div>

      {/* Central Visual Food Icon */}
      <div className="flex flex-col items-center justify-center my-auto py-3 z-10">
        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center backdrop-blur-md shadow-inner transition-transform duration-300 group-hover:scale-105">
          {getCategoryIcon(category)}
        </div>
      </div>

      {/* Bottom Poster Info: Title & Restaurant */}
      <div className="z-10 flex flex-col">
        <h4 className="text-sm sm:text-base font-bold text-white tracking-tight line-clamp-2 leading-snug group-hover:text-[#FF6B4A] transition-colors">
          {name}
        </h4>
        <p className="text-[11px] sm:text-xs text-zinc-400 font-normal mt-0.5 truncate">
          {restaurant} &middot; <span className="text-zinc-500">{city}</span>
        </p>
      </div>

      {/* Letterboxd Action Overlay (Appears on card hover) */}
      {showActionsOnHover && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center gap-3 z-20">
          <div className="flex items-center gap-2">
            <button
              type="button"
              title="Já Provei"
              aria-label="Já Provei"
              aria-pressed={isWatched}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (dishId) toggleWatched(dishId);
              }}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors border cursor-pointer ${
                isWatched
                  ? "bg-[#00E054] text-black border-[#00E054]"
                  : "bg-white/10 hover:bg-[#00E054] hover:text-black text-white border-white/20"
              }`}
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              type="button"
              title="Gostei"
              aria-label="Gostei"
              aria-pressed={isLiked}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (dishId) toggleLiked(dishId);
              }}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors border cursor-pointer ${
                isLiked
                  ? "bg-[#FF6B4A] text-white border-[#FF6B4A]"
                  : "bg-white/10 hover:bg-[#FF6B4A] hover:text-white text-white border-white/20"
              }`}
            >
              <Heart className={`w-4 h-4 ${isLiked ? "fill-white" : ""}`} />
            </button>
            <button
              type="button"
              title="Quero Provar (Watchlist)"
              aria-label="Quero Provar"
              aria-pressed={isWatchlisted}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (dishId) toggleWatchlist(dishId);
              }}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors border cursor-pointer ${
                isWatchlisted
                  ? "bg-[#40BCF4] text-black border-[#40BCF4]"
                  : "bg-white/10 hover:bg-[#40BCF4] hover:text-black text-white border-white/20"
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isWatchlisted ? "fill-black" : ""}`} />
            </button>
          </div>
          <span className="text-[10px] font-medium text-zinc-200">
            {isWatched ? "Provado" : isWatchlisted ? "Na Watchlist" : "Ações Rápidas"}
          </span>
        </div>
      )}

      {/* Decorative inner film-like accent line */}
      <div
        className="absolute bottom-0 left-0 right-0 h-[2.5px] opacity-75"
        style={{ backgroundColor: accentColor }}
      />
    </div>
  );
}
