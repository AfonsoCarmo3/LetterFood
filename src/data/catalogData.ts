import type { DishItem, ReviewItem, CommunityListItem, DishCategory } from "@/types/homepage";
import { MORE_DISHES } from "./moreDishes";
import { getDishImage } from "./dishImages";
import { EXTRA_DISHES, EXTRA_RESTAURANTS } from "./extraCatalog";
import { FRIEND_REVIEWS } from "./reviewsData";
import {
  POPULAR_AMIGOS_DISHES,
  POPULAR_PORTUGAL_DISHES,
  LATEST_REVIEWS,
  COMMUNITY_LISTS,
} from "./homepageData";

/** One opening period; days use Date#getDay() (0 = Sunday). Times are "HH:MM", "00:00" closes at midnight. */
export interface OpeningPeriod {
  days: number[];
  open: string;
  close: string;
}

const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];
const TUE_SUN = [0, 2, 3, 4, 5, 6];
const MON_SAT = [1, 2, 3, 4, 5, 6];
const WED_MON = [0, 1, 3, 4, 5, 6];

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
  /** Opening hours as shown to people. */
  hours: string;
  /** Machine-readable opening hours (used for the open/closed badge). */
  schedule: OpeningPeriod[];
  tags: string[];
  /** Approximate coordinates, for the map. */
  lat: number;
  lng: number;
}

export const ALL_DISHES: DishItem[] = [
  ...POPULAR_AMIGOS_DISHES,
  ...POPULAR_PORTUGAL_DISHES,
  ...MORE_DISHES,
  ...EXTRA_DISHES,
];

export const ALL_REVIEWS: ReviewItem[] = [...LATEST_REVIEWS, ...FRIEND_REVIEWS];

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
    schedule: [
      { days: TUE_SUN, open: "12:00", close: "15:00" },
      { days: TUE_SUN, open: "19:00", close: "23:30" },
    ],
    tags: ["Esplanada", "Cerveja artesanal", "Grupos"],
    lat: 41.5503,
    lng: -8.42,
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
    schedule: [{ days: MON_SAT, open: "19:00", close: "23:00" }],
    tags: ["Omakase", "Reserva recomendada", "Vegetariano"],
    lat: 41.153,
    lng: -8.62,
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
    schedule: [{ days: EVERY_DAY, open: "12:00", close: "23:00" }],
    tags: ["Forno a lenha", "Take-away", "Família"],
    lat: 41.545,
    lng: -8.418,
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
    schedule: [{ days: EVERY_DAY, open: "12:00", close: "00:00" }],
    tags: ["Clássico", "Grupos", "Sem glúten"],
    lat: 41.148,
    lng: -8.611,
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
    schedule: [
      { days: TUE_SUN, open: "12:30", close: "15:00" },
      { days: TUE_SUN, open: "19:30", close: "23:00" },
    ],
    tags: ["De autor", "Vista ria", "Reserva recomendada"],
    lat: 40.642,
    lng: -8.648,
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
    schedule: [{ days: WED_MON, open: "18:30", close: "23:30" }],
    tags: ["Napolitana", "Vegetariano", "Vinhos naturais"],
    lat: 41.551,
    lng: -8.426,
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
    schedule: [
      { days: MON_SAT, open: "12:00", close: "15:30" },
      { days: MON_SAT, open: "19:00", close: "23:00" },
    ],
    tags: ["Clássico", "Marisco", "Grupos"],
    lat: 38.7155,
    lng: -9.1405,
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
    schedule: [{ days: EVERY_DAY, open: "08:00", close: "00:00" }],
    tags: ["Take-away", "Pequeno-almoço", "Doces"],
    lat: 38.711,
    lng: -9.144,
  },
  {
    id: "rest-adega-sabores",
    name: "Adega dos Sabores",
    city: "Guimarães",
    specialty: "Cozinha Minhota",
    rating: 4.6,
    dishesCount: 20,
    priceRange: "€€",
    category: "tradicional",
    description: "Adega no centro histórico com cozido, rojões e vinho verde da casa.",
    address: "Largo da Oliveira 8, Guimarães",
    hours: "Ter–Dom · 12:00–15:00, 19:00–22:30",
    schedule: [
      { days: TUE_SUN, open: "12:00", close: "15:00" },
      { days: TUE_SUN, open: "19:00", close: "22:30" },
    ],
    tags: ["Centro histórico", "Vinho verde", "Grupos"],
    lat: 41.4425,
    lng: -8.2918,
  },
  {
    id: "rest-o-pescador",
    name: "O Pescador",
    city: "Matosinhos",
    specialty: "Peixe Grelhado & Marisco",
    rating: 4.7,
    dishesCount: 24,
    priceRange: "€€€",
    category: "marisco",
    description: "Grelha à porta e peixe do dia escolhido na montra, a dois passos da lota.",
    address: "Rua Heróis de França 410, Matosinhos",
    hours: "Seg–Sáb · 12:00–16:00, 19:00–23:00",
    schedule: [
      { days: MON_SAT, open: "12:00", close: "16:00" },
      { days: MON_SAT, open: "19:00", close: "23:00" },
    ],
    tags: ["Peixe do dia", "Grelha", "Esplanada"],
    lat: 41.1844,
    lng: -8.6963,
  },
  {
    id: "rest-tasca-ribeira",
    name: "Tasca da Ribeira",
    city: "Porto",
    specialty: "Francesinhas & Petiscos",
    rating: 4.5,
    dishesCount: 15,
    priceRange: "€",
    category: "francesinha",
    description: "Tasca de azulejo à beira-rio com francesinha, tripas e vinho a copo.",
    address: "Cais da Ribeira 21, Porto",
    hours: "Todos os dias · 11:30–23:30",
    schedule: [{ days: EVERY_DAY, open: "11:30", close: "23:30" }],
    tags: ["Vista rio", "Petiscos", "Vegetariano"],
    lat: 41.1405,
    lng: -8.6133,
  },
  {
    id: "rest-smash-club",
    name: "Smash Club",
    city: "Lisboa",
    specialty: "Smash Burgers",
    rating: 4.5,
    dishesCount: 9,
    priceRange: "€",
    category: "hamburguer",
    description: "Hambúrgueres smash na chapa com pão brioche e molho secreto da casa.",
    address: "Rua da Rosa 87, Lisboa",
    hours: "Todos os dias · 12:00–00:00",
    schedule: [{ days: EVERY_DAY, open: "12:00", close: "00:00" }],
    tags: ["Take-away", "Até tarde", "Batidos"],
    lat: 38.7134,
    lng: -9.1449,
  },
  {
    id: "rest-burger-lab",
    name: "Burger Lab",
    city: "Porto",
    specialty: "Hambúrgueres de Autor",
    rating: 4.4,
    dishesCount: 11,
    priceRange: "€€",
    category: "hamburguer",
    description:
      "Laboratório de hambúrgueres com carnes nacionais maturadas e pão de fermentação lenta.",
    address: "Rua de Santa Catarina 512, Porto",
    hours: "Ter–Dom · 12:00–15:00, 19:00–23:00",
    schedule: [
      { days: TUE_SUN, open: "12:00", close: "15:00" },
      { days: TUE_SUN, open: "19:00", close: "23:00" },
    ],
    tags: ["Carne nacional", "Família", "Sem glúten"],
    lat: 41.1522,
    lng: -8.6054,
  },
  {
    id: "rest-brasa-viva",
    name: "Brasa Viva",
    city: "Coimbra",
    specialty: "Churrasqueira & Leitão",
    rating: 4.7,
    dishesCount: 17,
    priceRange: "€€",
    category: "carne",
    description: "Churrasqueira de família com leitão à Bairrada e carnes na brasa de carvão.",
    address: "Rua da Sofia 140, Coimbra",
    hours: "Seg–Sáb · 12:00–15:00, 19:00–22:30",
    schedule: [
      { days: MON_SAT, open: "12:00", close: "15:00" },
      { days: MON_SAT, open: "19:00", close: "22:30" },
    ],
    tags: ["Brasa", "Leitão", "Grupos"],
    lat: 40.2115,
    lng: -8.4292,
  },
  {
    id: "rest-casa-doce",
    name: "Casa Doce",
    city: "Coimbra",
    specialty: "Doçaria Conventual",
    rating: 4.8,
    dishesCount: 12,
    priceRange: "€",
    category: "sobremesa",
    description: "Pastelaria de doçaria conventual: pastéis de Tentúgal, pudins e queijadas.",
    address: "Rua Ferreira Borges 55, Coimbra",
    hours: "Todos os dias · 08:00–20:00",
    schedule: [{ days: EVERY_DAY, open: "08:00", close: "20:00" }],
    tags: ["Doces", "Pequeno-almoço", "Take-away"],
    lat: 40.2093,
    lng: -8.4296,
  },
  {
    id: "rest-forno-se",
    name: "Forno da Sé",
    city: "Viseu",
    specialty: "Assados em Forno a Lenha",
    rating: 4.6,
    dishesCount: 10,
    priceRange: "€€",
    category: "carne",
    description: "Vitela à Lafões e cabrito assados em forno de lenha, junto à Sé de Viseu.",
    address: "Adro da Sé 4, Viseu",
    hours: "Ter–Dom · 12:00–15:30",
    schedule: [{ days: TUE_SUN, open: "12:00", close: "15:30" }],
    tags: ["Forno a lenha", "Almoços", "Clássico"],
    lat: 40.6566,
    lng: -7.9125,
  },
  {
    id: "rest-mare-alta",
    name: "Maré Alta",
    city: "Faro",
    specialty: "Arrozes & Cataplanas",
    rating: 4.8,
    dishesCount: 19,
    priceRange: "€€€",
    category: "marisco",
    description: "Cataplanas e arroz de marisco algarvios servidos com vista para a Ria Formosa.",
    address: "Doca de Faro 3, Faro",
    hours: "Todos os dias · 12:00–15:00, 19:00–23:00",
    schedule: [
      { days: EVERY_DAY, open: "12:00", close: "15:00" },
      { days: EVERY_DAY, open: "19:00", close: "23:00" },
    ],
    tags: ["Vista ria", "Marisco", "Reserva recomendada"],
    lat: 37.0179,
    lng: -7.9351,
  },
  {
    id: "rest-cais-7",
    name: "Cais 7",
    city: "Setúbal",
    specialty: "Choco Frito & Peixe do Sado",
    rating: 4.6,
    dishesCount: 14,
    priceRange: "€€",
    category: "marisco",
    description: "O choco frito mais falado de Setúbal, com ostras do Sado e peixe grelhado.",
    address: "Avenida Luísa Todi 300, Setúbal",
    hours: "Qua–Seg · 12:00–15:00, 19:00–22:30",
    schedule: [
      { days: WED_MON, open: "12:00", close: "15:00" },
      { days: WED_MON, open: "19:00", close: "22:30" },
    ],
    tags: ["Choco frito", "Esplanada", "Família"],
    lat: 38.5244,
    lng: -8.8926,
  },
  {
    id: "rest-celeiro",
    name: "Celeiro Alentejano",
    city: "Évora",
    specialty: "Cozinha Alentejana",
    rating: 4.7,
    dishesCount: 21,
    priceRange: "€€",
    category: "tradicional",
    description: "Migas, açordas e porco preto numa antiga casa agrícola dentro das muralhas.",
    address: "Rua 5 de Outubro 61, Évora",
    hours: "Ter–Dom · 12:30–15:00, 19:30–22:30",
    schedule: [
      { days: TUE_SUN, open: "12:30", close: "15:00" },
      { days: TUE_SUN, open: "19:30", close: "22:30" },
    ],
    tags: ["Porco preto", "Vinhos do Alentejo", "Clássico"],
    lat: 38.5714,
    lng: -7.9087,
  },
  {
    id: "rest-taberna-lima",
    name: "Taberna do Lima",
    city: "Viana do Castelo",
    specialty: "Cozinha do Alto Minho",
    rating: 4.6,
    dishesCount: 16,
    priceRange: "€€",
    category: "tradicional",
    description: "Sarrabulho, polvo e bacalhau à moda do Alto Minho, junto ao rio Lima.",
    address: "Rua da Bandeira 112, Viana do Castelo",
    hours: "Seg–Sáb · 12:00–15:00, 19:00–22:00",
    schedule: [
      { days: MON_SAT, open: "12:00", close: "15:00" },
      { days: MON_SAT, open: "19:00", close: "22:00" },
    ],
    tags: ["Minhoto", "Vinho verde", "Grupos"],
    lat: 41.6932,
    lng: -8.8329,
  },
  {
    id: "rest-kaizen",
    name: "Kaizen Sushi",
    city: "Lisboa",
    specialty: "Omakase & Sushi Contemporâneo",
    rating: 4.8,
    dishesCount: 18,
    priceRange: "€€€",
    category: "sushi",
    description: "Balcão de oito lugares com omakase sazonal e peixe da costa portuguesa.",
    address: "Rua do Século 41, Lisboa",
    hours: "Ter–Sáb · 19:00–23:30",
    schedule: [{ days: [2, 3, 4, 5, 6], open: "19:00", close: "23:30" }],
    tags: ["Omakase", "Reserva recomendada", "De autor"],
    lat: 38.7137,
    lng: -9.1488,
  },
  {
    id: "rest-nonna-rosa",
    name: "Nonna Rosa",
    city: "Guimarães",
    specialty: "Pizzaria Italiana",
    rating: 4.6,
    dishesCount: 13,
    priceRange: "€€",
    category: "pizza",
    description: "Receitas da avó italiana, burrata fresca e massa com 48 horas de fermentação.",
    address: "Rua de Santa Maria 19, Guimarães",
    hours: "Todos os dias · 12:00–15:00, 19:00–23:30",
    schedule: [
      { days: EVERY_DAY, open: "12:00", close: "15:00" },
      { days: EVERY_DAY, open: "19:00", close: "23:30" },
    ],
    tags: ["Forno a lenha", "Vegetariano", "Família"],
    lat: 41.4437,
    lng: -8.2953,
  },
  ...EXTRA_RESTAURANTS,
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

/** Cover photo of a restaurant: its best rated dish, or a photo of its main category. */
export function getRestaurantImage(restaurant: RestaurantItem): string {
  const signature = getDishesByRestaurant(restaurant.name).sort(
    (a, b) => (b.rating ?? 0) - (a.rating ?? 0),
  )[0];
  return signature
    ? getDishImage(signature)
    : getDishImage({
        name: restaurant.specialty,
        category: restaurant.category,
        id: restaurant.id,
      });
}

/** The partner restaurant a catalog dish belongs to (matched by name). */
export function getRestaurantForDish(dish: DishItem): RestaurantItem | undefined {
  return ALL_RESTAURANTS.find((r) => r.name === dish.restaurant);
}

/** Dishes similar to `dish`: same category first, then same city; never the dish itself. */
export function getSimilarDishes(dish: DishItem, limit = 5): DishItem[] {
  const others = ALL_DISHES.filter((d) => d.id !== dish.id);
  const sameCategory = others.filter((d) => d.category === dish.category);
  const sameCity = others.filter((d) => d.city === dish.city && d.category !== dish.category);
  return [...sameCategory, ...sameCity].slice(0, limit);
}

/** Community reviews of a dish, most recent first. */
export function getReviewsForDish(dishId: string): ReviewItem[] {
  return ALL_REVIEWS.filter((r) => r.dishId === dishId).sort((a, b) =>
    (b.reviewedAt ?? "").localeCompare(a.reviewedAt ?? ""),
  );
}

/** Dishes of a community list, best rated first. */
export function getListDishes(list: CommunityListItem): DishItem[] {
  return list.dishIds
    .map((id) => getDishById(id))
    .filter((d): d is DishItem => d !== undefined)
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
}

export function getCommunityListById(id: string): CommunityListItem | undefined {
  return ALL_LISTS.find((l) => l.id === id);
}
