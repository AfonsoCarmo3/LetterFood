"use client";

import { useLetterFood } from "@/context/LetterFoodContext";
import { getInitials } from "@/lib/validation";

/** Name, initials and plan of the person using the app (session first, then profile name). */
export function useProfileIdentity() {
  const { user, profileName, selectedPlan } = useLetterFood();
  const name = profileName || user?.name || "Visitante";
  return {
    name,
    initials: getInitials(name),
    isPro: selectedPlan === "pro",
  };
}
