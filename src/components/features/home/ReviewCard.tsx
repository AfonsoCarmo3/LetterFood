"use client";

import { Star, Heart } from "lucide-react";
import { DishPoster } from "@/components/ui/DishPoster";
import { useLetterFood } from "@/context/LetterFoodContext";
import type { ReviewItem } from "@/types/homepage";

interface ReviewCardProps {
  review: ReviewItem;
}

export function ReviewCard({ review }: ReviewCardProps) {
  const isImageRight = review.layoutVariant === "image-right";
  const { likedReviewIds, toggleReviewLike } = useLetterFood();
  const isLiked = likedReviewIds.includes(review.id);
  const displayLikes = review.likesCount + (isLiked ? 1 : 0);

  return (
    <article
      className={`w-full flex flex-col ${
        isImageRight ? "lg:flex-row-reverse" : "lg:flex-row"
      } items-start lg:items-center gap-6 lg:gap-12 py-6 border-b border-white/5 pb-10`}
    >
      {/* Dish Poster Thumbnail (Letterboxd Style) */}
      <div className="w-full sm:w-[218px] flex-shrink-0 group">
        <DishPoster
          name={review.dishName}
          restaurant={review.restaurant}
          city={review.city}
          category={review.category}
          gradient={review.gradient}
          rating={review.rating}
          showActionsOnHover={false}
          className="shadow-xl"
        />
      </div>

      {/* Review Content */}
      <div
        className={`flex-1 flex flex-col ${
          isImageRight ? "lg:items-end lg:text-right" : "lg:items-start lg:text-left"
        }`}
      >
        {/* Review Title */}
        <h3 className="text-xl sm:text-2xl lg:text-[32px] lg:leading-[44px] font-semibold text-white mb-2">
          {review.title}
        </h3>

        {/* Reviewer Meta & Star Rating */}
        <div
          className={`flex items-center gap-3 mb-4 flex-wrap ${
            isImageRight ? "lg:justify-end" : "lg:justify-start"
          }`}
        >
          {/* Author Badge */}
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-zinc-700 border border-white/20 flex items-center justify-center">
              <span className="text-[10px] font-bold text-white">{review.authorInitials}</span>
            </div>
            <span className="text-sm font-medium text-zinc-300">
              Review por <strong className="text-white">{review.authorName}</strong>
            </span>
          </div>

          <span className="text-zinc-600" aria-hidden="true">
            &bull;
          </span>

          {/* Star Rating (Letterboxd Green Stars) */}
          <div
            className="flex items-center gap-1"
            aria-label={`Classificação: ${review.rating} de 5 estrelas`}
          >
            {[1, 2, 3, 4, 5].map((starIndex) => (
              <Star
                key={starIndex}
                className={`w-4 h-4 lg:w-4.5 lg:h-4.5 ${
                  starIndex <= review.rating
                    ? "text-[#00E054] fill-[#00E054]"
                    : "text-zinc-600 fill-zinc-600/30"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Review Paragraph Text */}
        <p className="text-sm sm:text-base lg:text-[18px] lg:leading-[29px] font-normal text-zinc-200 max-w-[1250px] mb-4">
          {review.content}
        </p>

        {/* Social / Like Counter (Letterboxd Style) */}
        <button
          type="button"
          onClick={() => toggleReviewLike(review.id)}
          aria-pressed={isLiked}
          className={`flex items-center gap-2 text-xs font-semibold transition-colors cursor-pointer ${
            isLiked ? "text-[#FF6B4A]" : "text-zinc-400 hover:text-white"
          } ${isImageRight ? "lg:justify-end" : "lg:justify-start"}`}
        >
          <Heart
            className={`w-4 h-4 text-[#FF6B4A] ${isLiked ? "fill-[#FF6B4A]" : "fill-[#FF6B4A]/20"}`}
          />
          <span>{displayLikes} pessoas gostaram desta review</span>
        </button>
      </div>
    </article>
  );
}
