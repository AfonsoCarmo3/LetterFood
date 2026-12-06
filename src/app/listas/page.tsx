"use client";

import { useMemo, useState } from "react";
import { Heart, Layers, SlidersHorizontal, Users } from "lucide-react";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Reveal } from "@/components/motion/Reveal";
import { CommunityListsSection } from "@/components/features/home/CommunityListsSection";
import { MyListsSection } from "@/components/features/lists/MyListsSection";
import { Select } from "@/components/ui/Select";
import { ALL_LISTS, getListDishes } from "@/data/catalogData";
import { useLetterFood } from "@/context/LetterFoodContext";

type SortKey = "likes" | "dishes" | "rating";

const TOTAL_DISHES = new Set(ALL_LISTS.flatMap((l) => l.dishIds)).size;
const TOTAL_LIKES = ALL_LISTS.reduce((sum, l) => sum + l.likesCount, 0);

function averageRating(listDishes: { rating?: number }[]): number {
  return listDishes.length
    ? listDishes.reduce((sum, d) => sum + (d.rating ?? 0), 0) / listDishes.length
    : 0;
}

export default function ListasPage() {
  const [sortBy, setSortBy] = useState<SortKey>("likes");
  const { likedListIds } = useLetterFood();

  const sortedLists = useMemo(() => {
    return [...ALL_LISTS].sort((a, b) => {
      if (sortBy === "likes") {
        const likesA = a.likesCount + (likedListIds.includes(a.id) ? 1 : 0);
        const likesB = b.likesCount + (likedListIds.includes(b.id) ? 1 : 0);
        return likesB - likesA;
      }
      if (sortBy === "rating") {
        return averageRating(getListDishes(b)) - averageRating(getListDishes(a));
      }
      return b.dishIds.length - a.dishIds.length;
    });
  }, [sortBy, likedListIds]);

  return (
    <MotionProvider>
      <div className="min-h-screen flex flex-col bg-[#2F2E33] text-white">
        <Navbar />
        <main className="flex-1 py-8 lg:py-12">
          <div className="app-container">
            <Reveal>
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-white/15 mb-2">
                <div>
                  <h1 className="text-3xl sm:text-4xl font-semibold text-white">Listas</h1>
                  <p className="text-sm sm:text-base text-zinc-400 mt-1">
                    Coleções de pratos criadas por ti e pela comunidade LetterFood.
                  </p>
                </div>
                <dl className="flex gap-6 text-sm">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-[#FF6B4A]" />
                    <div>
                      <dt className="text-zinc-400 text-xs">Listas</dt>
                      <dd className="font-semibold">{ALL_LISTS.length}</dd>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Layers className="w-5 h-5 text-[#FF6B4A]" />
                    <div>
                      <dt className="text-zinc-400 text-xs">Pratos</dt>
                      <dd className="font-semibold">{TOTAL_DISHES}</dd>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Heart className="w-5 h-5 text-[#FF6B4A] fill-[#FF6B4A]" />
                    <div>
                      <dt className="text-zinc-400 text-xs">Gostos</dt>
                      <dd className="font-semibold">{TOTAL_LIKES + likedListIds.length}</dd>
                    </div>
                  </div>
                </dl>
              </div>
            </Reveal>
          </div>

          <MyListsSection />

          <div className="app-container relative z-30 flex items-center justify-end gap-3 -mb-2 mt-4">
            <span className="text-xs text-zinc-400">Ordenar por</span>
            <Select
              label="Ordenar listas"
              value={sortBy}
              onChange={setSortBy}
              icon={<SlidersHorizontal className="w-4 h-4" />}
              className="w-52"
              options={[
                { value: "likes", label: "Mais gostadas" },
                { value: "rating", label: "Melhor nota média" },
                { value: "dishes", label: "Mais pratos" },
              ]}
            />
          </div>
          <CommunityListsSection title="Listas da Comunidade" moreHref={null} lists={sortedLists} />
        </main>
        <Footer />
      </div>
    </MotionProvider>
  );
}
