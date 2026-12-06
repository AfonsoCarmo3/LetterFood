import Link from "next/link";
import { ReviewCard } from "./ReviewCard";
import { Reveal } from "@/components/motion/Reveal";
import type { ReviewItem } from "@/types/homepage";

interface LatestReviewsSectionProps {
  title?: string;
  /** Target of the "Mais" link; pass null to hide it (e.g. on a full list page). */
  moreHref?: string | null;
  reviews: ReviewItem[];
  emptyMessage?: string;
}

export function LatestReviewsSection({
  title = "Últimas Reviews",
  moreHref = "#",
  reviews,
  emptyMessage,
}: LatestReviewsSectionProps) {
  return (
    <section className="w-full py-5 lg:py-8">
      <div className="app-container">
        {/* Section Header */}
        <Reveal>
          <div className="flex items-end justify-between pb-3 border-b border-white/15 mb-6">
            <h2 className="text-xl sm:text-2xl lg:text-[28px] font-medium text-white tracking-normal">
              {title}
            </h2>
            {moreHref && (
              <Link
                href={moreHref}
                className="text-sm sm:text-base font-normal text-white/90 hover:text-white underline underline-offset-4 decoration-[#DAD9D9] transition-colors"
              >
                Mais
              </Link>
            )}
          </div>
        </Reveal>

        {reviews.length === 0 && emptyMessage && (
          <p role="status" className="py-8 text-sm text-zinc-400">
            {emptyMessage}
          </p>
        )}

        {/* Reviews Stack */}
        <div className="space-y-8 lg:space-y-10">
          {reviews.map((review, index) => (
            <Reveal key={review.id} delay={index * 0.08}>
              <ReviewCard review={review} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
