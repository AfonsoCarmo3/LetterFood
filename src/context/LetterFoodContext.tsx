"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { ReviewItem } from "@/types/homepage";

interface LetterFoodState {
  watchedIds: string[];
  likedIds: string[];
  watchlistIds: string[];
  likedReviewIds: string[];
  likedListIds: string[];
  followingRestaurantIds: string[];
  customReviews: Record<string, ReviewItem[]>;
  profileName: string;
}

const STORAGE_KEY = "letterfood_state_v1";

const DEFAULT_STATE: LetterFoodState = {
  watchedIds: ["dish-amigos-1", "dish-amigos-4"],
  likedIds: ["dish-amigos-1"],
  watchlistIds: ["dish-pt-4"],
  likedReviewIds: [],
  likedListIds: [],
  followingRestaurantIds: ["rest-taberna-belga"],
  customReviews: {},
  profileName: "Afonso",
};

interface LetterFoodContextValue extends LetterFoodState {
  toggleWatched: (dishId: string) => void;
  toggleLiked: (dishId: string) => void;
  toggleWatchlist: (dishId: string) => void;
  toggleReviewLike: (reviewId: string) => void;
  toggleListLike: (listId: string) => void;
  toggleFollowRestaurant: (restaurantId: string) => void;
  addDishReview: (dishId: string, review: ReviewItem) => void;
  setProfileName: (name: string) => void;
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
  };

  return <LetterFoodContext.Provider value={value}>{children}</LetterFoodContext.Provider>;
}

const FALLBACK_CONTEXT: LetterFoodContextValue = {
  ...DEFAULT_STATE,
  toggleWatched: () => {},
  toggleLiked: () => {},
  toggleWatchlist: () => {},
  toggleReviewLike: () => {},
  toggleListLike: () => {},
  toggleFollowRestaurant: () => {},
  addDishReview: () => {},
  setProfileName: () => {},
};

export function useLetterFood(): LetterFoodContextValue {
  const ctx = useContext(LetterFoodContext);
  return ctx ?? FALLBACK_CONTEXT;
}
