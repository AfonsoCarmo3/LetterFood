import Image from "next/image";
import { Star } from "lucide-react";
import type { DishItem } from "@/types/homepage";

interface DishCardProps {
  dish: DishItem;
}

export function DishCard({ dish }: DishCardProps) {
  const author = dish.author;

  return (
    <div className="flex flex-col w-full max-w-[344px] group">
      {/* Dish Image Box */}
      <div className="relative w-full aspect-[344/471] rounded-[20px] overflow-hidden bg-zinc-800 shadow-lg border border-white/5 transition-transform duration-300 group-hover:scale-[1.02]">
        <Image
          src={dish.imageSrc}
          alt={dish.imageAlt}
          fill
          className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 344px"
        />
        {/* Subtle dark gradient overlay at bottom for depth */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60" />
      </div>

      {/* Author & Rating Pill (Rendered when author metadata is supplied) */}
      {author && (
        <div className="flex items-center gap-3 mt-3.5 px-1">
          {/* Reviewer Avatar */}
          <div className="relative w-10 h-10 lg:w-11 lg:h-11 rounded-full overflow-hidden border border-white/30 flex-shrink-0">
            <Image
              src={author.avatarSrc}
              alt={author.name}
              fill
              className="object-cover object-top"
              sizes="44px"
            />
          </div>

          {/* Reviewer Name and Rating */}
          <div className="flex flex-col justify-center">
            <span className="text-white font-medium text-lg lg:text-xl tracking-tight leading-tight">
              {author.name}
            </span>
            {/* Star Rating (5-star scale) */}
            <div
              className="flex items-center gap-1 mt-0.5"
              aria-label={`Classificação: ${author.rating} de 5 estrelas`}
            >
              {[1, 2, 3, 4, 5].map((starIndex) => (
                <Star
                  key={starIndex}
                  className={`w-3.5 h-3.5 ${
                    starIndex <= author.rating
                      ? "text-zinc-200 fill-zinc-200"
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
