import type { DishItem, ReviewItem, CommunityListItem, DishCategory } from "@/types/homepage";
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
  /** Main category, used for the cover image. */
  category: DishCategory;
  description: string;
  address: string;
  /** Opening hours, one line per period. */
  hours: string;
  tags: string[];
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
    category: "francesinha",
    description:
      "Taberna de bairro conhecida pelo molho encorpado e pela carta de cervejas belgas.",
    address: "Rua de São Marcos 32, Braga",
    hours: "Ter–Dom · 12:00–15:00, 19:00–23:30",
    tags: ["Esplanada", "Cerveja artesanal", "Grupos"],
  },
  {
    id: "rest-shari",
    name: "Shari Bar",
    city: "Porto",
    specialty: "Sushi & Cozinha Japonesa",
    rating: 4.5,
    dishesCount: 22,
    priceRange: "€€€",
    category: "sushi",
    description: "Balcão intimista de sushi com peixe da lota de Matosinhos e menus de degustação.",
    address: "Rua de Cedofeita 210, Porto",
    hours: "Seg–Sáb · 19:00–23:00",
    tags: ["Omakase", "Reserva recomendada", "Vegetariano"],
  },
  {
    id: "rest-il-forno",
    name: "Il Forno",
    city: "Braga",
    specialty: "Pizzas em Forno a Lenha",
    rating: 4.6,
    dishesCount: 18,
    priceRange: "€€",
    category: "pizza",
    description:
      "Pizzaria de forno a lenha com massa de fermentação lenta e ingredientes italianos.",
    address: "Avenida da Liberdade 615, Braga",
    hours: "Todos os dias · 12:00–23:00",
    tags: ["Forno a lenha", "Take-away", "Família"],
  },
  {
    id: "rest-brasao",
    name: "Cervejaria Brasão",
    city: "Porto",
    specialty: "Cozinha Tradicional & Francesinhas",
    rating: 4.9,
    dishesCount: 16,
    priceRange: "€€",
    category: "francesinha",
    description:
      "Cervejaria clássica da Baixa, referência para francesinhas e petiscos portugueses.",
    address: "Rua de Ramalho Ortigão 28, Porto",
    hours: "Todos os dias · 12:00–00:00",
    tags: ["Clássico", "Grupos", "Sem glúten"],
  },
  {
    id: "rest-subenshi",
    name: "Subenshi",
    city: "Aveiro",
    specialty: "Sushi de Autor",
    rating: 4.7,
    dishesCount: 25,
    priceRange: "€€€",
    category: "sushi",
    description: "Sushi de autor com influências portuguesas, à beira da ria.",
    address: "Cais da Fonte Nova 15, Aveiro",
    hours: "Ter–Dom · 12:30–15:00, 19:30–23:00",
    tags: ["De autor", "Vista ria", "Reserva recomendada"],
  },
  {
    id: "rest-retrogusto",
    name: "Retrogusto 22",
    city: "Braga",
    specialty: "Pizza Napolitana",
    rating: 4.8,
    dishesCount: 12,
    priceRange: "€€",
    category: "pizza",
    description: "Pizza napolitana certificada, com farinhas italianas e tomate San Marzano.",
    address: "Rua do Souto 22, Braga",
    hours: "Qua–Seg · 18:30–23:30",
    tags: ["Napolitana", "Vegetariano", "Vinhos naturais"],
  },
  {
    id: "rest-solar-presuntos",
    name: "Solar dos Presuntos",
    city: "Lisboa",
    specialty: "Gastronomia Minhota & Tradicional",
    rating: 4.9,
    dishesCount: 30,
    priceRange: "€€€",
    category: "tradicional",
    description: "Casa histórica de cozinha minhota, com marisco e bacalhau de referência.",
    address: "Rua das Portas de Santo Antão 150, Lisboa",
    hours: "Seg–Sáb · 12:00–15:30, 19:00–23:00",
    tags: ["Clássico", "Marisco", "Grupos"],
  },
  {
    id: "rest-manteigaria",
    name: "Manteigaria",
    city: "Lisboa",
    specialty: "Pastelaria Portuguesa",
    rating: 4.9,
    dishesCount: 4,
    priceRange: "€",
    category: "sobremesa",
    description: "Fábrica de pastéis de nata acabados de sair do forno, todo o dia.",
    address: "Rua do Loreto 2, Lisboa",
    hours: "Todos os dias · 08:00–00:00",
    tags: ["Take-away", "Pequeno-almoço", "Doces"],
  },
];

export const AVAILABLE_CITIES = Array.from(new Set(ALL_DISHES.map((d) => d.city))).sort();

export function getDishById(id: string): DishItem | undefined {
  return ALL_DISHES.find((d) => d.id === id);
}

export function getRestaurantById(id: string): RestaurantItem | undefined {
  return ALL_RESTAURANTS.find((r) => r.id === id);
}

/** Catalog dishes served at a restaurant (matched by name). */
export function getDishesByRestaurant(restaurantName: string): DishItem[] {
  return ALL_DISHES.filter((d) => d.restaurant === restaurantName);
}
