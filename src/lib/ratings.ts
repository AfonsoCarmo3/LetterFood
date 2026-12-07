import type { DishItem } from "@/types/homepage";

function hash(value: string): number {
  let h = 0;
  for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * Community votes for a dish (index 0 = 1★ … index 4 = 5★), excluding the current user.
 * The counts are built so that their weighted mean is exactly the dish's catalogue rating
 * (to one decimal), so the average and the bars always tell the same story.
 */
export function baseVotes(dish: Pick<DishItem, "id" | "rating">): number[] {
  const mean = dish.rating ?? 4;
  const total = 40 + (hash(dish.id) % 160);
  const weights = [1, 2, 3, 4, 5].map((k) => Math.exp(-((k - mean) ** 2) / 0.9));
  const sum = weights.reduce((a, b) => a + b, 0);
  const votes = weights.map((w) => Math.floor((w / sum) * total));
  // Hand out the votes lost to rounding to the stars closest to the mean.
  const byCloseness = [0, 1, 2, 3, 4].sort(
    (a, b) => Math.abs(a + 1 - mean) - Math.abs(b + 1 - mean),
  );
  for (let i = 0; votes.reduce((a, b) => a + b, 0) < total; i++) votes[byCloseness[i % 5]]++;

  // Nudge single votes one star up/down until sum(stars) / total == mean.
  const target = Math.round(mean * total);
  let points = votes.reduce((acc, n, i) => acc + n * (i + 1), 0);
  for (let guard = 0; points !== target && guard < 1000; guard++) {
    if (points < target) {
      const from = [...byCloseness].reverse().find((i) => i < 4 && votes[i] > 0) ?? 3;
      votes[from]--;
      votes[from + 1]++;
      points++;
    } else {
      const from = [...byCloseness].reverse().find((i) => i > 0 && votes[i] > 0) ?? 1;
      votes[from]--;
      votes[from - 1]++;
      points--;
    }
  }
  return votes;
}

export interface CommunityRating {
  /** Vote counts per star, index 0 = 1★ … 4 = 5★ (the user's own vote included). */
  votes: number[];
  total: number;
  /** Weighted mean of `votes`; null when nobody voted. */
  average: number | null;
  /** Bucket (1–5) the user's own vote falls in, when they voted. */
  userBucket: number | null;
}

/**
 * Average and distribution including the user's own rating. Half stars are
 * counted in the upper bucket (4.5 → 5★) and the average uses the exact value.
 */
export function communityRating(
  dish: Pick<DishItem, "id" | "rating">,
  userRating: number,
): CommunityRating {
  const votes = baseVotes(dish);
  let points = votes.reduce((acc, n, i) => acc + n * (i + 1), 0);
  let userBucket: number | null = null;
  if (userRating > 0) {
    userBucket = Math.min(5, Math.ceil(userRating));
    votes[userBucket - 1]++;
    points += userRating;
  }
  const total = votes.reduce((a, b) => a + b, 0);
  return { votes, total, average: total ? points / total : null, userBucket };
}
