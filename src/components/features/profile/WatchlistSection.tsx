"use client";

import { DishSection } from "@/components/features/home/DishSection";
import { ALL_DISHES } from "@/data/catalogData";
import { useLetterFood } from "@/context/LetterFoodContext";

interface WatchlistSectionProps {
  moreHref?: string | null;
}

/** Dishes the user saved with the "Quero provar" (bookmark) button. */
export function WatchlistSection({ moreHref = "/perfil/quero-provar" }: WatchlistSectionProps) {
  const { watchlistIds } = useLetterFood();
  const dishes = ALL_DISHES.filter((dish) => watchlistIds.includes(dish.id));

  return (
    <DishSection
      personal
      title="Quero provar"
      moreHref={moreHref}
      dishes={dishes}
      emptyMessage="Ainda não guardaste pratos para provar. Usa o botão “Quero provar” num prato."
    />
  );
}
