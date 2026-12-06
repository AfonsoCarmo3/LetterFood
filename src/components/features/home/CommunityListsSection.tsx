"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/motion/Reveal";
import { ListCard } from "@/components/features/lists/ListCard";
import { ListPreviewModal } from "@/components/features/lists/ListPreviewModal";
import { getListDishes } from "@/data/catalogData";
import { useLetterFood } from "@/context/LetterFoodContext";
import { useToast } from "@/context/ToastContext";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import type { CommunityListItem } from "@/types/homepage";

interface CommunityListsSectionProps {
  title?: string;
  /** Target of the "Mais" link; null hides it. */
  moreHref?: string | null;
  lists: CommunityListItem[];
}

export function CommunityListsSection({
  title = "Listas da Comunidade",
  moreHref = "/listas",
  lists,
}: CommunityListsSectionProps) {
  const { likedListIds, toggleListLike } = useLetterFood();
  const { requireAuth } = useAuthGuard();
  const { showToast } = useToast();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = lists.find((l) => l.id === selectedId) ?? null;

  const likesFor = (list: CommunityListItem) => {
    const liked = likedListIds.includes(list.id);
    return {
      liked,
      count: list.likesCount + (liked ? 1 : 0),
      onToggle: () => {
        if (!requireAuth("Inicia sessão para gostar de listas.")) return;
        toggleListLike(list.id);
        showToast(liked ? "Deixaste de gostar da lista." : `Gostaste de “${list.title}”.`);
      },
    };
  };

  return (
    <section className="w-full py-5 lg:py-8">
      <div className="app-container">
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

        <StaggerGrid
          key={lists.map((l) => l.id).join()}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-7"
        >
          {lists.map((list) => (
            <StaggerItem key={list.id} className="h-full">
              <ListCard
                title={list.title}
                subtitle={list.description}
                authorName={list.authorName}
                authorInitials={list.authorInitials}
                dishes={getListDishes(list)}
                likes={likesFor(list)}
                onOpen={() => setSelectedId(list.id)}
              />
            </StaggerItem>
          ))}
        </StaggerGrid>
      </div>

      {selected && (
        <ListPreviewModal
          open
          onClose={() => setSelectedId(null)}
          eyebrow={`Lista de ${selected.authorName}`}
          title={selected.title}
          description={selected.description}
          authorName={selected.authorName}
          authorInitials={selected.authorInitials}
          dishes={getListDishes(selected)}
          likes={likesFor(selected)}
          actions={
            <Link
              href={`/listas/${selected.id}`}
              className="px-4 py-2 rounded-full bg-[#FF6B4A] text-white text-sm font-semibold flex items-center gap-1.5 hover:opacity-90"
            >
              Abrir lista <ArrowRight className="w-4 h-4" />
            </Link>
          }
        />
      )}
    </section>
  );
}
