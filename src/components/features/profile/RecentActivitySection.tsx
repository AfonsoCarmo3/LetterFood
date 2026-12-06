"use client";

import { DishSection } from "@/components/features/home/DishSection";
import { getDishById } from "@/data/catalogData";
import { useLetterFood } from "@/context/LetterFoodContext";
import { useProfileIdentity } from "@/hooks/useProfileIdentity";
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
  const { watchedIds, ratings } = useLetterFood();
  const { name, initials } = useProfileIdentity();
  const dishes = [...watchedIds]
    .reverse()
    .map((id) => getDishById(id))
    .filter((d): d is DishItem => d !== undefined)
    .map((dish) => ({
      ...dish,
      author: ratings[dish.id] ? { name, initials, rating: ratings[dish.id] } : undefined,
    }));

  return (
    <DishSection
      title={limit ? "Atividade Recente" : `Comidas provadas (${dishes.length})`}
      moreHref={moreHref}
      dishes={limit ? dishes.slice(0, limit) : dishes}
      emptyMessage="Ainda não marcaste pratos como provados."
    />
  );
}
