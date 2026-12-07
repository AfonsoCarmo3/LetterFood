"use client";

import { DishSection } from "@/components/features/home/DishSection";
import { ALL_DISHES } from "@/data/catalogData";
import { useLetterFood } from "@/context/LetterFoodContext";

interface WantToEatAgainSectionProps {
  moreHref?: string | null;
}

export function WantToEatAgainSection({
  moreHref = "/perfil/quero-voltar-a-comer",
}: WantToEatAgainSectionProps) {
  const { wantToEatAgainIds } = useLetterFood();
  const dishes = ALL_DISHES.filter((dish) => wantToEatAgainIds.includes(dish.id));

  return (
    <DishSection
      personal
      title="Quero voltar a comer"
      moreHref={moreHref}
      dishes={dishes}
      emptyMessage="Ainda não guardaste pratos para voltar a comer."
    />
  );
}
