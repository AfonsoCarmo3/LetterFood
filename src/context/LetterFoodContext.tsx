"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { ReviewItem } from "@/types/homepage";
import { getDemoSeed } from "@/data/profileData";
import { getInitials } from "@/lib/validation";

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

/** Signed-in user (front-end session; replace with the real auth provider later). */
export interface SessionUser {
  name: string;
  email: string;
  initials: string;
  /** Plan stored on the account; applied on sign-in when present. */
  plan?: PlanTier;
}

/** Last completed Pro purchase, as returned by the checkout service. */
export interface SubscriptionRecord {
  orderId: string;
  plan: PlanTier;
  purchasedAt: string;
  sapBusinessPartnerId?: string;
  moloniDocumentId?: number;
  invoicePdfUrl?: string;
}

/** A list created by the user on /listas. */
export interface UserList {
  id: string;
  title: string;
  description: string;
  dishIds: string[];
  createdAt: string;
}

/** Free plan limit for user lists; Pro is unlimited. */
export const FREE_LIST_LIMIT = 3;

/** Everything that belongs to one account. Empty while nobody is signed in. */
export interface PersonalData {
  profileName: string;
  selectedPlan: PlanTier;
  subscription: SubscriptionRecord | null;
  myLists: UserList[];
  watchedIds: string[];
  likedIds: string[];
  watchlistIds: string[];
  wantToEatAgainIds: string[];
  likedReviewIds: string[];
  likedListIds: string[];
  followingRestaurantIds: string[];
  /** Community members the user follows (FRIENDS ids). */
  followingUserIds: string[];
  /** Reviews written in the app, per dish id. */
  customReviews: Record<string, ReviewItem[]>;
  /** The user's own star rating per dish id (0.5 – 5). */
  ratings: Record<string, number>;
  reservations: ReservationItem[];
}

interface LetterFoodState extends PersonalData {
  user: SessionUser | null;
  /** Saved personal data of accounts that signed out on this browser, by email. */
  accounts: Record<string, PersonalData>;
}

const STORAGE_KEY = "letterfood_state_v2";

export const EMPTY_PERSONAL_DATA: PersonalData = {
  profileName: "",
  selectedPlan: "free",
  subscription: null,
  myLists: [],
  watchedIds: [],
  likedIds: [],
  watchlistIds: [],
  wantToEatAgainIds: [],
  likedReviewIds: [],
  likedListIds: [],
  followingRestaurantIds: [],
  followingUserIds: [],
  customReviews: {},
  ratings: {},
  reservations: [],
};

const DEFAULT_STATE: LetterFoodState = {
  ...EMPTY_PERSONAL_DATA,
  user: null,
  accounts: {},
};

function pickPersonal(state: LetterFoodState): PersonalData {
  const personal = { ...EMPTY_PERSONAL_DATA };
  for (const key of Object.keys(EMPTY_PERSONAL_DATA) as (keyof PersonalData)[]) {
    (personal as Record<string, unknown>)[key] = state[key];
  }
  return personal;
}

interface LetterFoodContextValue extends LetterFoodState {
  toggleWatched: (dishId: string) => void;
  toggleLiked: (dishId: string) => void;
  toggleWatchlist: (dishId: string) => void;
  toggleWantToEatAgain: (dishId: string) => void;
  toggleReviewLike: (reviewId: string) => void;
  toggleListLike: (listId: string) => void;
  toggleFollowRestaurant: (restaurantId: string) => void;
  toggleFollowUser: (userId: string) => void;
  /** Sets (or clears with 0) the user's rating of a dish; rating marks it as tasted. */
  rateDish: (dishId: string, rating: number) => void;
  addDishReview: (dishId: string, review: ReviewItem) => void;
  deleteDishReview: (dishId: string, reviewId: string) => void;
  setProfileName: (name: string) => void;
  setSelectedPlan: (plan: PlanTier) => void;
  addReservation: (reservation: ReservationItem) => void;
  cancelReservation: (reservationId: string) => void;
  signIn: (user: SessionUser) => void;
  signOut: () => void;
  completeSubscription: (subscription: SubscriptionRecord) => void;
  saveList: (list: UserList) => void;
  deleteList: (listId: string) => void;
  toggleDishInList: (listId: string, dishId: string) => void;
}

const LetterFoodContext = createContext<LetterFoodContextValue | null>(null);

function toggleInArray(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
}

function withId(list: string[], id: string): string[] {
  return list.includes(id) ? list : [...list, id];
}

export function LetterFoodProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LetterFoodState>(() => {
    if (typeof window === "undefined") return DEFAULT_STATE;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = { ...DEFAULT_STATE, ...(JSON.parse(raw) as Partial<LetterFoodState>) };
        // Personal data only exists for a signed-in account.
        return saved.user ? saved : { ...saved, ...EMPTY_PERSONAL_DATA };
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

  /** Applies `update` only while signed in: visitors have no personal data. */
  const updatePersonal = (update: (prev: LetterFoodState) => Partial<LetterFoodState>) =>
    setState((prev) => (prev.user ? { ...prev, ...update(prev) } : prev));

  const value: LetterFoodContextValue = {
    ...state,
    toggleWatched: (id) =>
      updatePersonal((prev) => {
        const watchedIds = toggleInArray(prev.watchedIds, id);
        if (watchedIds.includes(id)) {
          // Tasting a dish takes it off "Quero provar".
          return { watchedIds, watchlistIds: prev.watchlistIds.filter((d) => d !== id) };
        }
        const ratings = { ...prev.ratings };
        delete ratings[id];
        return {
          watchedIds,
          ratings,
          wantToEatAgainIds: prev.wantToEatAgainIds.filter((d) => d !== id),
        };
      }),
    toggleLiked: (id) => updatePersonal((prev) => ({ likedIds: toggleInArray(prev.likedIds, id) })),
    toggleWatchlist: (id) =>
      updatePersonal((prev) => ({ watchlistIds: toggleInArray(prev.watchlistIds, id) })),
    toggleWantToEatAgain: (id) =>
      updatePersonal((prev) => ({
        wantToEatAgainIds: toggleInArray(prev.wantToEatAgainIds, id),
      })),
    toggleReviewLike: (id) =>
      updatePersonal((prev) => ({ likedReviewIds: toggleInArray(prev.likedReviewIds, id) })),
    toggleListLike: (id) =>
      updatePersonal((prev) => ({ likedListIds: toggleInArray(prev.likedListIds, id) })),
    toggleFollowRestaurant: (id) =>
      updatePersonal((prev) => ({
        followingRestaurantIds: toggleInArray(prev.followingRestaurantIds, id),
      })),
    toggleFollowUser: (id) =>
      updatePersonal((prev) => ({ followingUserIds: toggleInArray(prev.followingUserIds, id) })),
    rateDish: (dishId, rating) =>
      updatePersonal((prev) => {
        const ratings = { ...prev.ratings };
        if (rating > 0) ratings[dishId] = rating;
        else delete ratings[dishId];
        return {
          ratings,
          watchedIds: rating > 0 ? withId(prev.watchedIds, dishId) : prev.watchedIds,
          watchlistIds:
            rating > 0 ? prev.watchlistIds.filter((d) => d !== dishId) : prev.watchlistIds,
        };
      }),
    addDishReview: (dishId, review) =>
      updatePersonal((prev) => ({
        customReviews: {
          ...prev.customReviews,
          [dishId]: [review, ...(prev.customReviews[dishId] ?? [])],
        },
        ratings: { ...prev.ratings, [dishId]: review.rating },
        watchedIds: withId(prev.watchedIds, dishId),
        watchlistIds: prev.watchlistIds.filter((d) => d !== dishId),
      })),
    deleteDishReview: (dishId, reviewId) =>
      updatePersonal((prev) => ({
        customReviews: {
          ...prev.customReviews,
          [dishId]: (prev.customReviews[dishId] ?? []).filter((r) => r.id !== reviewId),
        },
      })),
    // The display name drives the greeting, the avatar initials and the user menu.
    setProfileName: (profileName) =>
      updatePersonal((prev) => {
        const name = profileName.trim().replace(/\s+/g, " ") || prev.profileName;
        return {
          profileName: name,
          user: prev.user ? { ...prev.user, name, initials: getInitials(name) } : prev.user,
        };
      }),
    setSelectedPlan: (selectedPlan) => updatePersonal(() => ({ selectedPlan })),
    addReservation: (reservation) =>
      updatePersonal((prev) => ({ reservations: [reservation, ...prev.reservations] })),
    cancelReservation: (id) =>
      updatePersonal((prev) => ({
        reservations: prev.reservations.filter((r) => r.id !== id),
      })),
    signIn: (user) =>
      setState((prev) => {
        const saved = prev.accounts[user.email];
        const personal: PersonalData = saved ?? {
          ...EMPTY_PERSONAL_DATA,
          ...getDemoSeed(user.email),
          profileName: user.name,
          selectedPlan: user.plan ?? "free",
        };
        const name = personal.profileName || user.name;
        return { ...prev, ...personal, user: { ...user, name, initials: getInitials(name) } };
      }),
    // Personal data is kept per account and hidden again until the next sign-in.
    signOut: () =>
      setState((prev) => {
        if (!prev.user) return prev;
        return {
          ...prev,
          ...EMPTY_PERSONAL_DATA,
          user: null,
          accounts: { ...prev.accounts, [prev.user.email]: pickPersonal(prev) },
        };
      }),
    completeSubscription: (subscription) =>
      updatePersonal(() => ({ subscription, selectedPlan: subscription.plan })),
    saveList: (list) =>
      updatePersonal((prev) => ({
        myLists: prev.myLists.some((l) => l.id === list.id)
          ? prev.myLists.map((l) => (l.id === list.id ? list : l))
          : [list, ...prev.myLists],
      })),
    deleteList: (listId) =>
      updatePersonal((prev) => ({ myLists: prev.myLists.filter((l) => l.id !== listId) })),
    toggleDishInList: (listId, dishId) =>
      updatePersonal((prev) => ({
        myLists: prev.myLists.map((l) =>
          l.id === listId ? { ...l, dishIds: toggleInArray(l.dishIds, dishId) } : l,
        ),
      })),
  };

  return <LetterFoodContext.Provider value={value}>{children}</LetterFoodContext.Provider>;
}

const noop = () => {};

const FALLBACK_CONTEXT: LetterFoodContextValue = {
  ...DEFAULT_STATE,
  toggleWatched: noop,
  toggleLiked: noop,
  toggleWatchlist: noop,
  toggleWantToEatAgain: noop,
  toggleReviewLike: noop,
  toggleListLike: noop,
  toggleFollowRestaurant: noop,
  toggleFollowUser: noop,
  rateDish: noop,
  addDishReview: noop,
  deleteDishReview: noop,
  setProfileName: noop,
  setSelectedPlan: noop,
  addReservation: noop,
  cancelReservation: noop,
  signIn: noop,
  signOut: noop,
  completeSubscription: noop,
  saveList: noop,
  deleteList: noop,
  toggleDishInList: noop,
};

export function useLetterFood(): LetterFoodContextValue {
  const ctx = useContext(LetterFoodContext);
  return ctx ?? FALLBACK_CONTEXT;
}
