import Link from "next/link";
import { ReviewCard } from "./ReviewCard";
import type { ReviewItem } from "@/types/homepage";

interface LatestReviewsSectionProps {
  title?: string;
  moreHref?: string;
  reviews: ReviewItem[];
}

export function LatestReviewsSection({
  title = "Últimas Reviews",
  moreHref = "#",
  reviews,
}: LatestReviewsSectionProps) {
  return (
    <section className="w-full px-6 lg:px-14 py-8 lg:py-14">
      <div className="max-w-[1600px] mx-auto">
        {/* Section Header */}
        <div className="flex items-end justify-between pb-4 border-b border-white/20 mb-10">
          <h2 className="text-2xl sm:text-3xl lg:text-[36px] font-medium text-white tracking-normal">
            {title}
          </h2>
          <Link
            href={moreHref}
            className="text-base sm:text-lg lg:text-[20px] font-normal text-white/90 hover:text-white underline underline-offset-4 decoration-[#DAD9D9] transition-colors"
          >
            Mais
          </Link>
        </div>

        {/* Reviews Stack */}
        <div className="space-y-12 lg:space-y-16">
          {reviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      </div>
    </section>
  );
}
