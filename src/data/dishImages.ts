/**
 * Every catalogue dish has its own photo, named after its id:
 * public/images/dishes/<dish id>.jpg (authors and licences in CREDITS.md).
 */
export function getDishImage(dish: { id: string }): string {
  return `/images/dishes/${dish.id}.jpg`;
}

/** Shown when there is no dish to take a photo from. */
export const FALLBACK_DISH_IMAGE = "/images/dishes/fallback.jpg";
