"use client";

import { DishSection } from "@/components/features/home/DishSection";
import { RECENT_ACTIVITY_DISHES } from "@/data/profileData";
import { useProfileIdentity } from "@/hooks/useProfileIdentity";

interface RecentActivitySectionProps {
  moreHref?: string | null;
}

/** Recent activity, signed with the current user's name. */
export function RecentActivitySection({
  moreHref = "/perfil/atividade",
}: RecentActivitySectionProps) {
  const { name, initials } = useProfileIdentity();
  const dishes = RECENT_ACTIVITY_DISHES.map((dish) => ({
    ...dish,
    author: dish.author && { ...dish.author, name, initials },
  }));

  return <DishSection title="Atividade Recente" moreHref={moreHref} dishes={dishes} />;
}
