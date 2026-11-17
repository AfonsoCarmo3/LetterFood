export interface DishAuthor {
  name: string;
  avatarSrc: string;
  rating: number; // 1 to 5
}

export interface DishItem {
  id: string;
  name: string;
  imageSrc: string;
  imageAlt: string;
  author?: DishAuthor;
}

export interface ReviewItem {
  id: string;
  dishName: string;
  title: string;
  content: string;
  rating: number;
  imageSrc: string;
  imageAlt: string;
  layoutVariant: "image-left" | "image-right";
}

export interface NavLinkItem {
  label: string;
  href: string;
}
