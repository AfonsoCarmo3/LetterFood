"use client";

import { DishSection } from "@/components/features/home/DishSection";
import { ALL_DISHES } from "@/data/catalogData";
import { useLetterFood } from "@/context/LetterFoodContext";

export function WantToEatAgainSection() {
  const { wantToEatAgainIds } = useLetterFood();
  const dishes = ALL_DISHES.filter((dish) => wantToEatAgainIds.includes(dish.id));

  return (
    <DishSection
      title="Quero voltar a comer"
      moreHref="/pratos"
      dishes={dishes}
      emptyMessage="Ainda não guardaste pratos para voltar a comer."
    />
  );
}
