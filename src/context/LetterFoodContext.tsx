"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { ReviewItem } from "@/types/homepage";

export type PlanTier = "free" | "pro";

export interface ReservationItem {
  id: string;
  restaurantId: string;
  restaurantName: string;
  name: string;
  phone: string;
  guests: number;
  date: string;
  time: string;
  nif?: string;
  notes?: string;
}

interface LetterFoodState {
  watchedIds: string[];
  likedIds: string[];
  watchlistIds: string[];
  wantToEatAgainIds: string[];
  likedReviewIds: string[];
  likedListIds: string[];
  followingRestaurantIds: string[];
  customReviews: Record<string, ReviewItem[]>;
  profileName: string;
  selectedPlan: PlanTier;
  reservations: ReservationItem[];
}

const STORAGE_KEY = "letterfood_state_v1";

const DEFAULT_STATE: LetterFoodState = {
  watchedIds: ["dish-amigos-1", "dish-amigos-4"],
  likedIds: ["dish-amigos-1"],
  watchlistIds: ["dish-pt-4"],
  wantToEatAgainIds: [],
  likedReviewIds: [],
  likedListIds: [],
  followingRestaurantIds: ["rest-taberna-belga"],
  customReviews: {},
  profileName: "Afonso",
  selectedPlan: "free",
  reservations: [],
};

interface LetterFoodContextValue extends LetterFoodState {
  toggleWatched: (dishId: string) => void;
  toggleLiked: (dishId: string) => void;
  toggleWatchlist: (dishId: string) => void;
  toggleWantToEatAgain: (dishId: string) => void;
  toggleReviewLike: (reviewId: string) => void;
  toggleListLike: (listId: string) => void;
  toggleFollowRestaurant: (restaurantId: string) => void;
  addDishReview: (dishId: string, review: ReviewItem) => void;
  setProfileName: (name: string) => void;
  setSelectedPlan: (plan: PlanTier) => void;
  addReservation: (reservation: ReservationItem) => void;
}

const LetterFoodContext = createContext<LetterFoodContextValue | null>(null);

function toggleInArray(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
}

export function LetterFoodProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LetterFoodState>(() => {
    if (typeof window === "undefined") return DEFAULT_STATE;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return { ...DEFAULT_STATE, ...(JSON.parse(raw) as Partial<LetterFoodState>) };
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_STATE;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state]);

  const value: LetterFoodContextValue = {
    ...state,
    toggleWatched: (id) =>
      setState((prev) => ({ ...prev, watchedIds: toggleInArray(prev.watchedIds, id) })),
    toggleLiked: (id) =>
      setState((prev) => ({ ...prev, likedIds: toggleInArray(prev.likedIds, id) })),
    toggleWatchlist: (id) =>
      setState((prev) => ({ ...prev, watchlistIds: toggleInArray(prev.watchlistIds, id) })),
    toggleWantToEatAgain: (id) =>
      setState((prev) => ({
        ...prev,
        wantToEatAgainIds: toggleInArray(prev.wantToEatAgainIds, id),
      })),
    toggleReviewLike: (id) =>
      setState((prev) => ({
        ...prev,
        likedReviewIds: toggleInArray(prev.likedReviewIds, id),
      })),
    toggleListLike: (id) =>
      setState((prev) => ({ ...prev, likedListIds: toggleInArray(prev.likedListIds, id) })),
    toggleFollowRestaurant: (id) =>
      setState((prev) => ({
        ...prev,
        followingRestaurantIds: toggleInArray(prev.followingRestaurantIds, id),
      })),
    addDishReview: (dishId, review) =>
      setState((prev) => ({
        ...prev,
        customReviews: {
          ...prev.customReviews,
          [dishId]: [review, ...(prev.customReviews[dishId] ?? [])],
        },
      })),
    setProfileName: (profileName) =>
      setState((prev) => ({ ...prev, profileName: profileName.trim() || prev.profileName })),
    setSelectedPlan: (selectedPlan) => setState((prev) => ({ ...prev, selectedPlan })),
    addReservation: (reservation) =>
      setState((prev) => ({
        ...prev,
        reservations: [reservation, ...prev.reservations],
      })),
  };

  return <LetterFoodContext.Provider value={value}>{children}</LetterFoodContext.Provider>;
}

const FALLBACK_CONTEXT: LetterFoodContextValue = {
  ...DEFAULT_STATE,
  toggleWatched: () => {},
  toggleLiked: () => {},
  toggleWatchlist: () => {},
  toggleWantToEatAgain: () => {},
  toggleReviewLike: () => {},
  toggleListLike: () => {},
  toggleFollowRestaurant: () => {},
  addDishReview: () => {},
  setProfileName: () => {},
  setSelectedPlan: () => {},
  addReservation: () => {},
};

export function useLetterFood(): LetterFoodContextValue {
  const ctx = useContext(LetterFoodContext);
  return ctx ?? FALLBACK_CONTEXT;
}
