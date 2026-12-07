export type DishCategory =
  | "francesinha"
  | "sushi"
  | "pizza"
  | "tradicional"
  | "sobremesa"
  | "hamburguer"
  | "carne"
  | "marisco"
  | "petiscos";

export interface DishAuthor {
  name: string;
  initials: string;
  rating: number; // 1 to 5
}

export interface DishItem {
  id: string;
  name: string;
  restaurant: string;
  city: string;
  category: DishCategory;
  gradient: string; // Tailwind gradient for poster placeholder
  accentColor: string;
  rating?: number;
  /** Average price in EUR. */
  price?: number;
  author?: DishAuthor;
}

export interface ReviewItem {
  id: string;
  /** Catalog dish the review is about. */
  dishId?: string;
  dishName: string;
  restaurant: string;
  city: string;
  category: DishCategory;
  gradient: string;
  title: string;
  content: string;
  rating: number;
  authorName: string;
  authorInitials: string;
  likesCount: number;
  layoutVariant: "image-left" | "image-right";
  reviewedAt?: string;
  wasRepeat?: boolean;
  tags?: string[];
  /** Author had LetterFood Pro when publishing (shows the Pro badge). */
  authorIsPro?: boolean;
}

export interface NavLinkItem {
  label: string;
  href: string;
}

export interface CommunityListItem {
  id: string;
  title: string;
  description: string;
  authorName: string;
  authorInitials: string;
  likesCount: number;
  /** Catalog dish ids; shown ranked by rating. */
  dishIds: string[];
}
