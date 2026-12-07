"use client";

import { DishSection } from "@/components/features/home/DishSection";
import { getDishById } from "@/data/catalogData";
import { useLetterFood } from "@/context/LetterFoodContext";
import type { DishItem } from "@/types/homepage";

interface RecentActivitySectionProps {
  moreHref?: string | null;
  /** Show only the latest N dishes (all when omitted). */
  limit?: number;
}

/** Dishes the user tasted, most recent first, with the rating they gave. */
export function RecentActivitySection({
  moreHref = "/perfil/atividade",
  limit,
}: RecentActivitySectionProps) {
  const { watchedIds } = useLetterFood();
  const dishes = [...watchedIds]
    .reverse()
    .map((id) => getDishById(id))
    .filter((d): d is DishItem => d !== undefined);

  return (
    <DishSection
      personal
      title={limit ? "Atividade Recente" : `Comidas provadas (${dishes.length})`}
      moreHref={moreHref}
      dishes={limit ? dishes.slice(0, limit) : dishes}
      emptyMessage="Ainda não marcaste pratos como provados."
    />
  );
}
