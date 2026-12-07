import type { DishCategory } from "@/types/homepage";

export const FALLBACK_CATEGORY_IMAGE = "/images/categories/fallback.jpg";

/** Photos per category; dishes pick one variant from their id so cards vary. */
export const CATEGORY_IMAGES: Record<DishCategory, string[]> = {
  francesinha: ["/images/categories/francesinha.jpg"],
  sushi: ["/images/categories/sushi.jpg", "/images/categories/sushi-2.jpg"],
  pizza: ["/images/categories/pizza.jpg", "/images/categories/pizza-2.jpg"],
  tradicional: ["/images/categories/tradicional.jpg"],
  sobremesa: ["/images/categories/sobremesa.jpg", "/images/categories/sobremesa-2.jpg"],
  hamburguer: ["/images/categories/hamburguer.jpg", "/images/categories/hamburguer-2.jpg"],
  carne: ["/images/categories/carne.jpg", "/images/categories/carne-2.jpg"],
  marisco: [
    "/images/categories/marisco.jpg",
    "/images/categories/marisco-2.jpg",
    "/images/categories/marisco-3.jpg",
  ],
  petiscos: ["/images/dishes/bifana.jpg", "/images/dishes/pasteis-bacalhau.jpg"],
};

export const CATEGORY_LABELS: Record<DishCategory, string> = {
  francesinha: "Francesinha",
  sushi: "Sushi",
  pizza: "Pizza",
  tradicional: "Tradicional",
  sobremesa: "Sobremesa",
  hamburguer: "Hambúrguer",
  carne: "Carne",
  marisco: "Peixe & Marisco",
  petiscos: "Petiscos & Sandes",
};

function hash(value: string): number {
  let h = 0;
  for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * Image for a dish category. With a `seed` (e.g. the dish id) a stable variant
 * is chosen, so dishes of the same category do not all share one photo.
 */
export function getCategoryImage(category: DishCategory, seed?: string): string {
  const images = CATEGORY_IMAGES[category];
  if (!images?.length) return FALLBACK_CATEGORY_IMAGE;
  return images[seed ? hash(seed) % images.length : 0];
}
