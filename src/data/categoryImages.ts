import type { DishCategory } from "@/types/homepage";

export const FALLBACK_CATEGORY_IMAGE = "/images/categories/fallback.jpg";

export const CATEGORY_IMAGES: Partial<Record<DishCategory, string>> = {
  francesinha: "/images/categories/francesinha.jpg",
  sushi: "/images/categories/sushi.jpg",
  pizza: "/images/categories/pizza.jpg",
  tradicional: "/images/categories/tradicional.jpg",
  sobremesa: "/images/categories/sobremesa.jpg",
};

/**
 * Returns the mapped image path for a dish category, falling back to a default
 * editorial food image when a category does not have a dedicated asset.
 */
export function getCategoryImage(category: DishCategory): string {
  return CATEGORY_IMAGES[category] ?? FALLBACK_CATEGORY_IMAGE;
}
