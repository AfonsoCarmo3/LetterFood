"use client";

import { LatestReviewsSection } from "@/components/features/home/LatestReviewsSection";
import { useLetterFood } from "@/context/LetterFoodContext";
import { useProfileIdentity } from "@/hooks/useProfileIdentity";

interface ProfileReviewsSectionProps {
  title?: string;
  moreHref?: string | null;
  /** Show only the most recent N reviews (all when omitted). */
  limit?: number;
}

/** The user's reviews (written in the app), most recent first. */
export function ProfileReviewsSection({
  title = "Últimas Reviews",
  moreHref = "/perfil/reviews",
  limit,
}: ProfileReviewsSectionProps) {
  const { customReviews } = useLetterFood();
  const { name, initials, isPro } = useProfileIdentity();

  const reviews = Object.values(customReviews)
    .flat()
    .map((review, index) => ({
      ...review,
      authorName: name,
      authorInitials: initials,
      authorIsPro: isPro,
      layoutVariant: index % 2 ? ("image-right" as const) : ("image-left" as const),
    }))
    .sort((a, b) => (b.reviewedAt ?? "").localeCompare(a.reviewedAt ?? ""));

  return (
    <LatestReviewsSection
      title={title}
      moreHref={moreHref}
      reviews={limit ? reviews.slice(0, limit) : reviews}
      emptyMessage="Ainda não escreveste reviews. Abre um prato e carrega em “Escrever review”."
    />
  );
}
