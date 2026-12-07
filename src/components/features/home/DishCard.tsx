"use client";

import Link from "next/link";
import { Eye, Star } from "lucide-react";
import { DishPoster } from "@/components/ui/DishPoster";
import { StarDisplay } from "@/components/ui/StarRating";
import { TiltCard } from "@/components/motion/TiltCard";
import { useLetterFood } from "@/context/LetterFoodContext";
import { useIsClient } from "@/hooks/useIsClient";
import type { DishItem } from "@/types/homepage";

interface DishCardProps {
  dish: DishItem;
  showAuthorRating?: boolean;
  /** Friend who recommended the dish (home page only; the catalogue hides it). */
  showAuthor?: boolean;
  /** Average price next to the city (catalogue). */
  showPrice?: boolean;
  /** Show the signed-in user's own rating under dishes they tasted. */
  showMyRating?: boolean;
  /** Profile pages: never show a friend's rating, only the user's own one. */
  personal?: boolean;
}

export function DishCard({
  dish,
  showAuthorRating = true,
  showAuthor = true,
  showPrice = false,
  showMyRating = true,
  personal = false,
}: DishCardProps) {
  const author = showAuthor && !personal ? dish.author : undefined;
  const isClient = useIsClient();
  const { user, watchedIds, ratings } = useLetterFood();
  const myRating = ratings[dish.id];
  const tasted =
    showMyRating &&
    isClient &&
    !!user &&
    (watchedIds.includes(dish.id) || (personal && myRating !== undefined));

  return (
    <div className="flex flex-col w-full group cursor-pointer">
      {/* Poster Component (Letterboxd Style) */}
      <Link href={`/pratos/${dish.id}`} className="block">
        <TiltCard>
          <DishPoster
            dishId={dish.id}
            name={dish.name}
            restaurant={dish.restaurant}
            city={dish.city}
            category={dish.category}
            gradient={dish.gradient}
            rating={personal ? undefined : dish.rating}
            price={showPrice ? dish.price : undefined}
          />
        </TiltCard>
      </Link>

      {/* The user's own rating for dishes they already tasted */}
      {tasted && !author && (
        <div className="flex items-center gap-1.5 mt-2 px-0.5 text-[11px] text-zinc-400">
          <Eye className="w-3.5 h-3.5 text-[#00E054]" aria-hidden="true" />
          {myRating ? (
            <>
              <span className="sr-only">A tua nota:</span>
              <StarDisplay value={myRating} size="xs" />
            </>
          ) : (
            <span>Provado · sem nota</span>
          )}
        </div>
      )}

      {/* Reviewer / Friend metadata pill (Popular entre amigos) */}
      {author && (
        <div className="flex items-center gap-2 mt-2 px-0.5">
          {/* Reviewer Initials Avatar */}
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-tr from-zinc-800 to-zinc-700 border border-white/20 flex items-center justify-center flex-shrink-0 shadow-md">
            <span className="text-[10px] sm:text-xs font-bold text-white tracking-wider">
              {author.initials}
            </span>
          </div>

          {/* Author Name and Letterboxd-style Stars */}
          <div className="flex flex-col justify-center min-w-0">
            <span className="text-white font-medium text-xs sm:text-sm tracking-tight leading-tight truncate">
              {author.name}
            </span>
            {showAuthorRating && (
              <div
                className="flex items-center gap-0.5 mt-0.5"
                aria-label={`Classificação: ${author.rating} de 5 estrelas`}
              >
                {[1, 2, 3, 4, 5].map((starIndex) => (
                  <Star
                    key={starIndex}
                    className={`w-3 h-3 ${
                      starIndex <= author.rating
                        ? "text-[#00E054] fill-[#00E054]"
                        : "text-zinc-600 fill-zinc-600/30"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
