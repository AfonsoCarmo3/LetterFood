"use client";

import { Star, Heart, Crown } from "lucide-react";
import { DishPoster } from "@/components/ui/DishPoster";
import { useLetterFood } from "@/context/LetterFoodContext";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import type { ReviewItem } from "@/types/homepage";

interface ReviewCardProps {
  review: ReviewItem;
}

export function ReviewCard({ review }: ReviewCardProps) {
  const isImageRight = review.layoutVariant === "image-right";
  const { likedReviewIds, toggleReviewLike } = useLetterFood();
  const { requireAuth } = useAuthGuard();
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
          dishId={review.dishId}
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
            {review.authorIsPro && (
              <span
                className="flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#FFB800]/15 border border-[#FFB800]/40 text-[#FFB800] text-[10px] font-bold uppercase tracking-wider"
                title="Membro LetterFood Pro"
              >
                <Crown className="w-3 h-3" /> Pro
              </span>
            )}
          </div>

          <span className="text-zinc-600" aria-hidden="true">
            &bull;
          </span>

          {/* Star Rating (Letterboxd Green Stars) */}
          <div
            className="flex items-center gap-1"
            aria-label={`Classificação: ${review.rating} de 5 estrelas`}
          >
            {[1, 2, 3, 4, 5].map((starIndex) => {
              const fillPercentage = Math.min(Math.max(review.rating - starIndex + 1, 0), 1) * 100;
              return (
                <span key={starIndex} className="relative block h-4 w-4 lg:h-[18px] lg:w-[18px]">
                  <Star className="absolute inset-0 h-full w-full fill-zinc-600/30 text-zinc-600" />
                  <span
                    className="absolute inset-y-0 left-0 overflow-hidden"
                    style={{ width: `${fillPercentage}%` }}
                  >
                    <Star className="h-full w-4 fill-[#00E054] text-[#00E054] lg:w-[18px]" />
                  </span>
                </span>
              );
            })}
          </div>

          {review.reviewedAt && (
            <time className="text-xs text-zinc-400" dateTime={review.reviewedAt}>
              {new Intl.DateTimeFormat("pt-PT", { dateStyle: "medium" }).format(
                new Date(`${review.reviewedAt}T12:00:00`),
              )}
            </time>
          )}
        </div>

        {/* Review Paragraph Text */}
        <p className="text-sm sm:text-base lg:text-[18px] lg:leading-[29px] font-normal text-zinc-200 max-w-[1250px] mb-4">
          {review.content}
        </p>

        {((review.tags?.length ?? 0) > 0 || review.wasRepeat) && (
          <ul className="mb-4 flex flex-wrap gap-2">
            {review.wasRepeat && (
              <li className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-zinc-300">
                Já tinha provado
              </li>
            )}
            {review.tags?.map((tag) => (
              <li
                key={tag}
                className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-zinc-300"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}

        {/* Social / Like Counter (Letterboxd Style) */}
        <button
          type="button"
          onClick={() =>
            requireAuth("Inicia sessão para gostar de reviews.") && toggleReviewLike(review.id)
          }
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
