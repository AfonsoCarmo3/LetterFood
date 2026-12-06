"use client";

import { useMemo, useState } from "react";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CommunityListsSection } from "@/components/features/home/CommunityListsSection";
import { MyListsSection } from "@/components/features/lists/MyListsSection";
import { ALL_LISTS } from "@/data/catalogData";
import { useLetterFood } from "@/context/LetterFoodContext";

export default function ListasPage() {
  const [sortBy, setSortBy] = useState<"likes" | "dishes">("likes");
  const { likedListIds } = useLetterFood();

  const sortedLists = useMemo(() => {
    return [...ALL_LISTS].sort((a, b) => {
      if (sortBy === "likes") {
        const likesA = a.likesCount + (likedListIds.includes(a.id) ? 1 : 0);
        const likesB = b.likesCount + (likedListIds.includes(b.id) ? 1 : 0);
        return likesB - likesA;
      }
      return b.dishesCount - a.dishesCount;
    });
  }, [sortBy, likedListIds]);

  return (
    <MotionProvider>
      <div className="min-h-screen flex flex-col bg-[#2F2E33] text-white">
        <Navbar />
        <main className="flex-1 py-6 lg:py-10">
          <MyListsSection />
          <div className="app-container flex items-center justify-end gap-3 mb-2">
            <span className="text-xs text-zinc-400">Ordenar por:</span>
            <button
              type="button"
              onClick={() => setSortBy("likes")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                sortBy === "likes"
                  ? "bg-[#FF6B4A] text-white"
                  : "bg-[#242328] text-zinc-300 border border-white/10"
              }`}
            >
              Mais gostadas
            </button>
            <button
              type="button"
              onClick={() => setSortBy("dishes")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                sortBy === "dishes"
                  ? "bg-[#FF6B4A] text-white"
                  : "bg-[#242328] text-zinc-300 border border-white/10"
              }`}
            >
              Mais pratos
            </button>
          </div>
          <CommunityListsSection title="Todas as Listas da Comunidade" lists={sortedLists} />
        </main>
        <Footer />
      </div>
    </MotionProvider>
  );
}
