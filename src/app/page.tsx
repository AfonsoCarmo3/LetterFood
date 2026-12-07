import { MotionProvider } from "@/components/motion/MotionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroBanner } from "@/components/features/home/HeroBanner";
import { DishSection } from "@/components/features/home/DishSection";
import { CommunityListsSection } from "@/components/features/home/CommunityListsSection";
import { LatestReviewsSection } from "@/components/features/home/LatestReviewsSection";
import { DishRoulette } from "@/components/features/home/DishRoulette";
import { PassportTeaser } from "@/components/features/home/PassportTeaser";
import {
  POPULAR_AMIGOS_DISHES,
  POPULAR_PORTUGAL_DISHES,
  COMMUNITY_LISTS,
  LATEST_REVIEWS,
} from "@/data/homepageData";

export default function Home() {
  return (
    <MotionProvider>
      <div className="min-h-screen flex flex-col bg-[#2F2E33] text-white">
        {/* Top Navigation Bar */}
        <Navbar />

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col pb-16">
          {/* Hero Section with Search Pill */}
          <HeroBanner />

          {/* Section 1: Popular entre amigos */}
          <DishSection
            title="Popular entre amigos"
            moreHref={null}
            dishes={POPULAR_AMIGOS_DISHES}
            showAuthorRating={false}
          />

          {/* "Não sabes o que comer?" roulette */}
          <DishRoulette />

          {/* Passaporte Gastronómico (gamification) */}
          <PassportTeaser />

          {/* Section 2: Popular em Portugal */}
          <DishSection
            title="Popular em Portugal"
            moreHref="/pratos"
            dishes={POPULAR_PORTUGAL_DISHES}
          />

          {/* Section 3: Listas da Comunidade (Letterboxd Style) */}
          <CommunityListsSection lists={COMMUNITY_LISTS.slice(0, 3)} />

          {/* Section 4: Últimas Reviews */}
          <LatestReviewsSection reviews={LATEST_REVIEWS} moreHref="/reviews" />
        </main>

        {/* Page Footer */}
        <Footer />
      </div>
    </MotionProvider>
  );
}
