"use client";

import { Star } from "lucide-react";
import { DishPoster } from "@/components/ui/DishPoster";
import type { DishItem } from "@/types/homepage";

interface DishCardProps {
  dish: DishItem;
}

export function DishCard({ dish }: DishCardProps) {
  const author = dish.author;

  return (
    <div className="flex flex-col w-full max-w-[344px] group cursor-pointer">
      {/* Poster Component (Letterboxd Style) */}
      <DishPoster
        name={dish.name}
        restaurant={dish.restaurant}
        city={dish.city}
        category={dish.category}
        gradient={dish.gradient}
        accentColor={dish.accentColor}
        rating={dish.rating}
      />

      {/* Reviewer / Friend metadata pill (Popular entre amigos) */}
      {author && (
        <div className="flex items-center gap-3 mt-3 px-1">
          {/* Reviewer Initials Avatar */}
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-zinc-800 to-zinc-700 border border-white/20 flex items-center justify-center flex-shrink-0 shadow-md">
            <span className="text-xs font-bold text-white tracking-wider">{author.initials}</span>
          </div>

          {/* Author Name and Letterboxd-style Stars */}
          <div className="flex flex-col justify-center">
            <span className="text-white font-medium text-base lg:text-lg tracking-tight leading-tight">
              {author.name}
            </span>
            <div
              className="flex items-center gap-1 mt-0.5"
              aria-label={`Classificação: ${author.rating} de 5 estrelas`}
            >
              {[1, 2, 3, 4, 5].map((starIndex) => (
                <Star
                  key={starIndex}
                  className={`w-3.5 h-3.5 ${
                    starIndex <= author.rating
                      ? "text-[#00E054] fill-[#00E054]"
                      : "text-zinc-600 fill-zinc-600/30"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
