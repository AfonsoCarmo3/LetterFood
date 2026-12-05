import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProfileHeader } from "@/components/features/profile/ProfileHeader";
import { WantToEatAgainSection } from "@/components/features/profile/WantToEatAgainSection";
import { WatchlistSection } from "@/components/features/profile/WatchlistSection";
import { DishSection } from "@/components/features/home/DishSection";
import { LatestReviewsSection } from "@/components/features/home/LatestReviewsSection";
import {
  FAVORITE_DISHES,
  RECENT_ACTIVITY_DISHES,
  PROFILE_REVIEWS,
  PROFILE_USER,
} from "@/data/profileData";

export const metadata: Metadata = {
  title: `${PROFILE_USER.name} | Perfil LetterFood`,
  description: `Perfil gastronómico e avaliações de ${PROFILE_USER.name} no LetterFood.`,
};

export default function ProfilePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#2F2E33] text-white">
      {/* Top Navigation Bar */}
      <Navbar />

      {/* Main Profile Content Area */}
      <main className="flex-1 flex flex-col pb-16">
        {/* Profile Header Block */}
        <ProfileHeader />

        {/* Section 1: Comidas Favoritas */}
        <DishSection
          title="Comidas Favoritas"
          moreHref="/perfil/favoritas"
          dishes={FAVORITE_DISHES}
        />

        {/* Section 2: Dishes saved to try ("Quero provar") */}
        <WatchlistSection />

        {/* Section 3: Dishes to eat again */}
        <WantToEatAgainSection />

        {/* Section 4: Atividade Recente */}
        <DishSection
          title="Atividade Recente"
          moreHref="/perfil/atividade"
          dishes={RECENT_ACTIVITY_DISHES}
        />

        {/* Section 5: Últimas Reviews */}
        <LatestReviewsSection reviews={PROFILE_REVIEWS} moreHref="/perfil/reviews" />
      </main>

      {/* Page Footer */}
      <Footer />
    </div>
  );
}
