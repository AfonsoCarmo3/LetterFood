"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FavoritesSection } from "@/components/features/profile/FavoritesSection";
import { WatchlistSection } from "@/components/features/profile/WatchlistSection";
import { WantToEatAgainSection } from "@/components/features/profile/WantToEatAgainSection";
import { RecentActivitySection } from "@/components/features/profile/RecentActivitySection";
import { ProfileReviewsSection } from "@/components/features/profile/ProfileReviewsSection";
import { RequireAuth } from "@/components/auth/RequireAuth";

/** Full-page views opened by the "Mais" links on /perfil. */
function ProfileSectionContent({ section }: { section: string }) {
  switch (section) {
    case "favoritas":
      return <FavoritesSection moreHref={null} />;
    case "atividade":
      return <RecentActivitySection moreHref={null} />;
    case "quero-provar":
      return <WatchlistSection moreHref={null} />;
    case "quero-voltar-a-comer":
      return <WantToEatAgainSection moreHref={null} />;
    case "reviews":
      return <ProfileReviewsSection title="Todas as Reviews" moreHref={null} />;
    default:
      return null;
  }
}

const KNOWN_SECTIONS = [
  "favoritas",
  "atividade",
  "quero-provar",
  "quero-voltar-a-comer",
  "reviews",
];

function ProfileSectionPageContent() {
  const { secao } = useParams<{ secao: string }>();
  const isKnown = KNOWN_SECTIONS.includes(secao);

  return (
    <MotionProvider>
      <div className="min-h-screen flex flex-col bg-[#2F2E33] text-white">
        <Navbar />
        <RequireAuth>
          <main className="flex-1 flex flex-col pt-6 pb-16">
            <div className="app-container">
              <Link
                href="/perfil"
                className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Voltar ao perfil
              </Link>
            </div>
            {isKnown ? (
              <ProfileSectionContent section={secao} />
            ) : (
              <div className="app-container py-16 text-center">
                <h1 className="text-2xl font-semibold">Secção não encontrada</h1>
              </div>
            )}
          </main>
        </RequireAuth>
        <Footer />
      </div>
    </MotionProvider>
  );
}

/** useParams() must run inside Suspense when Cache Components are enabled. */
export default function ProfileSectionPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#2F2E33]" />}>
      <ProfileSectionPageContent />
    </Suspense>
  );
}
