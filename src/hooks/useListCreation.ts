"use client";

import { useLetterFood, FREE_LIST_LIMIT } from "@/context/LetterFoodContext";
import { useToast } from "@/context/ToastContext";
import { useAuthGuard } from "./useAuthGuard";

/**
 * Checks whether the user may create a new list: needs a session, and the
 * free plan is limited to FREE_LIST_LIMIT lists (Pro benefit: unlimited).
 */
export function useListCreation() {
  const { myLists, selectedPlan } = useLetterFood();
  const { requireAuth } = useAuthGuard();
  const { showToast } = useToast();
  const atFreeLimit = selectedPlan !== "pro" && myLists.length >= FREE_LIST_LIMIT;

  const canCreateList = () => {
    if (!requireAuth("Inicia sessão para criar listas.")) return false;
    if (atFreeLimit) {
      showToast(
        `O plano Gratuito permite ${FREE_LIST_LIMIT} listas. Passa a Pro para listas ilimitadas.`,
        "info",
      );
      return false;
    }
    return true;
  };

  return { canCreateList, atFreeLimit };
}
