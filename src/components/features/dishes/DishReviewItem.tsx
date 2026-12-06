"use client";

import { Crown, Heart, Trash2 } from "lucide-react";
import { StarDisplay } from "@/components/ui/StarRating";
import { getFriendByName } from "@/data/friends";
import { useLetterFood } from "@/context/LetterFoodContext";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import type { ReviewItem } from "@/types/homepage";

interface DishReviewItemProps {
  review: ReviewItem;
  /** Highlights the user's own review and allows deleting it. */
  isOwn?: boolean;
  onDelete?: () => void;
}

/** Compact review for the dish page (no poster: the dish is already on screen). */
export function DishReviewItem({ review, isOwn = false, onDelete }: DishReviewItemProps) {
  const { likedReviewIds, toggleReviewLike, followingUserIds } = useLetterFood();
  const { requireAuth } = useAuthGuard();
  const friend = getFriendByName(review.authorName);
  const isFollowing = friend ? followingUserIds.includes(friend.id) : false;
  const isLiked = likedReviewIds.includes(review.id);

  return (
    <article
      className={`rounded-2xl border p-5 sm:p-6 ${
        isOwn ? "bg-[#FF6B4A]/[0.06] border-[#FF6B4A]/30" : "bg-[#242328] border-white/10"
      }`}
    >
      <header className="flex flex-wrap items-center gap-3">
        <span
          className={`w-10 h-10 rounded-full bg-gradient-to-br ${
            friend?.color ?? "from-zinc-700 to-zinc-600"
          } flex items-center justify-center text-xs font-bold text-white shadow-md`}
        >
          {review.authorInitials}
        </span>
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-sm font-semibold text-white">
            {isOwn ? "A tua review" : review.authorName}
            {review.authorIsPro && (
              <span
                className="flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#FFB800]/15 border border-[#FFB800]/40 text-[#FFB800] text-[10px] font-bold uppercase tracking-wider"
                title="Membro LetterFood Pro"
              >
                <Crown className="w-3 h-3" /> Pro
              </span>
            )}
            {isFollowing && (
              <span className="px-1.5 py-0.5 rounded bg-[#40BCF4]/15 border border-[#40BCF4]/40 text-[#40BCF4] text-[10px] font-bold uppercase tracking-wider">
                Amigo
              </span>
            )}
          </p>
          <p className="flex items-center gap-2 text-xs text-zinc-400 mt-0.5">
            <StarDisplay value={review.rating} size="xs" />
            {review.reviewedAt && (
              <time dateTime={review.reviewedAt}>
                {new Intl.DateTimeFormat("pt-PT", { dateStyle: "medium" }).format(
                  new Date(`${review.reviewedAt}T12:00:00`),
                )}
              </time>
            )}
            {review.wasRepeat && <span>· repetição</span>}
          </p>
        </div>
        {isOwn && onDelete && (
          <button
            type="button"
            onClick={onDelete}
            aria-label="Apagar review"
            className="ml-auto p-2 rounded-full text-zinc-400 hover:text-red-300 hover:bg-red-500/10 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </header>

      {review.title && <h3 className="text-lg font-semibold text-white mt-4">{review.title}</h3>}
      <p className="text-sm sm:text-[15px] leading-relaxed text-zinc-300 mt-1.5">
        {review.content}
      </p>

      <footer className="flex flex-wrap items-center gap-2 mt-4">
        {review.tags?.map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-zinc-300"
          >
            {tag}
          </span>
        ))}
        {!isOwn && (
          <button
            type="button"
            aria-pressed={isLiked}
            onClick={() =>
              requireAuth("Inicia sessão para gostar de reviews.") && toggleReviewLike(review.id)
            }
            className={`ml-auto flex items-center gap-1.5 text-xs font-semibold cursor-pointer transition-colors ${
              isLiked ? "text-[#FF6B4A]" : "text-zinc-400 hover:text-white"
            }`}
          >
            <Heart
              className={`w-4 h-4 text-[#FF6B4A] ${isLiked ? "fill-[#FF6B4A]" : "fill-[#FF6B4A]/20"}`}
            />
            {review.likesCount + (isLiked ? 1 : 0)}
          </button>
        )}
      </footer>
    </article>
  );
}
