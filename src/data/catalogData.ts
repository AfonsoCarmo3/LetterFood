import type { DishItem, ReviewItem, CommunityListItem } from "@/types/homepage";
import {
  POPULAR_AMIGOS_DISHES,
  POPULAR_PORTUGAL_DISHES,
  LATEST_REVIEWS,
  COMMUNITY_LISTS,
} from "./homepageData";

export interface RestaurantItem {
  id: string;
  name: string;
  city: string;
  specialty: string;
  rating: number;
  dishesCount: number;
  priceRange: "€" | "€€" | "€€€";
}

export const ALL_DISHES: DishItem[] = [...POPULAR_AMIGOS_DISHES, ...POPULAR_PORTUGAL_DISHES];

export const ALL_REVIEWS: ReviewItem[] = [...LATEST_REVIEWS];

export const ALL_LISTS: CommunityListItem[] = [...COMMUNITY_LISTS];

export const ALL_RESTAURANTS: RestaurantItem[] = [
  {
    id: "rest-taberna-belga",
    name: "Taberna Belga",
    city: "Braga",
    specialty: "Francesinhas & Cervejas Artesanais",
    rating: 4.8,
    dishesCount: 14,
    priceRange: "€€",
  },
  {
    id: "rest-shari",
    name: "Shari Bar",
    city: "Porto",
    specialty: "Sushi & Cozinha Japonesa",
    rating: 4.5,
    dishesCount: 22,
    priceRange: "€€€",
  },
  {
    id: "rest-il-forno",
    name: "Il Forno",
    city: "Braga",
    specialty: "Pizzas em Forno a Lenha",
    rating: 4.6,
    dishesCount: 18,
    priceRange: "€€",
  },
  {
    id: "rest-brasao",
    name: "Cervejaria Brasão",
    city: "Porto",
    specialty: "Cozinha Tradicional & Francesinhas",
    rating: 4.9,
    dishesCount: 16,
    priceRange: "€€",
  },
  {
    id: "rest-subenshi",
    name: "Subenshi",
    city: "Aveiro",
    specialty: "Sushi de Autor",
    rating: 4.7,
    dishesCount: 25,
    priceRange: "€€€",
  },
  {
    id: "rest-retrogusto",
    name: "Retrogusto 22",
    city: "Braga",
    specialty: "Pizza Napolitana",
    rating: 4.8,
    dishesCount: 12,
    priceRange: "€€",
  },
  {
    id: "rest-solar-presuntos",
    name: "Solar dos Presuntos",
    city: "Lisboa",
    specialty: "Gastronomia Minhota & Tradicional",
    rating: 4.9,
    dishesCount: 30,
    priceRange: "€€€",
  },
  {
    id: "rest-manteigaria",
    name: "Manteigaria",
    city: "Lisboa",
    specialty: "Pastelaria Portuguesa",
    rating: 4.9,
    dishesCount: 4,
    priceRange: "€",
  },
];

export const AVAILABLE_CITIES = Array.from(new Set(ALL_DISHES.map((d) => d.city))).sort();

export function getDishById(id: string): DishItem | undefined {
  return ALL_DISHES.find((d) => d.id === id);
}
