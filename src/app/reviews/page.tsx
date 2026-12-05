"use client";

import { MotionProvider } from "@/components/motion/MotionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { LatestReviewsSection } from "@/components/features/home/LatestReviewsSection";
import { ALL_REVIEWS } from "@/data/catalogData";
import { useLetterFood } from "@/context/LetterFoodContext";
import { useIsClient } from "@/hooks/useIsClient";

/** All community reviews; reviews written in the app appear first. */
export default function ReviewsPage() {
  const isClient = useIsClient();
  const { customReviews } = useLetterFood();
  const ownReviews = isClient ? Object.values(customReviews).flat() : [];

  return (
    <MotionProvider>
      <div className="min-h-screen flex flex-col bg-[#2F2E33] text-white">
        <Navbar />
        <main className="flex-1 pt-6 pb-16">
          <LatestReviewsSection
            title="Reviews da Comunidade"
            moreHref={null}
            reviews={[...ownReviews, ...ALL_REVIEWS]}
          />
        </main>
        <Footer />
      </div>
    </MotionProvider>
  );
}
