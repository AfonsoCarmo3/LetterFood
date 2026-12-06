import type { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { ProfileHeader } from "@/components/features/profile/ProfileHeader";
import { WantToEatAgainSection } from "@/components/features/profile/WantToEatAgainSection";
import { FavoritesSection } from "@/components/features/profile/FavoritesSection";
import { WatchlistSection } from "@/components/features/profile/WatchlistSection";
import { RecentActivitySection } from "@/components/features/profile/RecentActivitySection";
import { ProfileReviewsSection } from "@/components/features/profile/ProfileReviewsSection";
import { ProfileStatsSection } from "@/components/features/profile/ProfileStatsSection";

export const metadata: Metadata = {
  title: "O meu perfil | LetterFood",
  description: "Perfil gastronómico, listas e avaliações no LetterFood.",
};

export default function ProfilePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#2F2E33] text-white">
      <Navbar />

      <RequireAuth>
        <main className="flex-1 flex flex-col pb-16">
          <ProfileHeader />
          <ProfileStatsSection />
          <FavoritesSection />
          <WatchlistSection />
          <WantToEatAgainSection />
          <RecentActivitySection limit={10} />
          <ProfileReviewsSection limit={2} />
        </main>
      </RequireAuth>

      <Footer />
    </div>
  );
}
