"use client";

import { DishSection } from "@/components/features/home/DishSection";
import { ALL_DISHES } from "@/data/catalogData";
import { useLetterFood } from "@/context/LetterFoodContext";

interface FavoritesSectionProps {
  moreHref?: string | null;
}

/** "Comidas Favoritas" = dishes the user liked (heart button), with the user's own rating. */
export function FavoritesSection({ moreHref = "/perfil/favoritas" }: FavoritesSectionProps) {
  const { likedIds } = useLetterFood();
  const dishes = ALL_DISHES.filter((dish) => likedIds.includes(dish.id));

  return (
    <DishSection
      personal
      title="Comidas Favoritas"
      moreHref={moreHref}
      dishes={dishes}
      emptyMessage="Ainda não tens favoritos. Carrega no coração na página de um prato."
    />
  );
}
