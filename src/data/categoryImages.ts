import type { DishCategory } from "@/types/homepage";

export const FALLBACK_CATEGORY_IMAGE = "/images/categories/fallback.png";

export const CATEGORY_IMAGES: Partial<Record<DishCategory, string>> = {
  francesinha: "/images/categories/francesinha.png",
  sushi: "/images/categories/sushi.png",
  pizza: "/images/categories/pizza.png",
  tradicional: "/images/categories/tradicional.png",
  sobremesa: "/images/categories/sobremesa.png",
};

/**
 * Returns the mapped image path for a dish category, falling back to a default
 * editorial food image when a category does not have a dedicated asset.
 */
export function getCategoryImage(category: DishCategory): string {
  return CATEGORY_IMAGES[category] ?? FALLBACK_CATEGORY_IMAGE;
}
