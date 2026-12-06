import type { ReviewItem } from "@/types/homepage";

/** Everyone in the community follows the demo profile back (see FRIENDS). */
export const FOLLOWER_IDS = [
  "friend-mariana",
  "friend-luisa",
  "friend-gustavo",
  "friend-guilherme",
  "friend-joao",
];

/** Reviews the Afonso demo account already wrote (seeded on first sign-in). */
export const PROFILE_REVIEWS: ReviewItem[] = [
  {
    id: "profile-rev-diavola",
    dishId: "dish-amigos-3",
    dishName: "Pizza Diavola & Burrata",
    restaurant: "Il Forno",
    city: "Braga",
    category: "pizza",
    gradient: "from-red-950/80 via-zinc-900 to-black",
    title: "A pizza que me fez voltar a Braga",
    authorName: "Afonso",
    authorInitials: "A",
    rating: 4.5,
    likesCount: 17,
    layoutVariant: "image-left",
    reviewedAt: "2026-11-24",
    tags: ["Picante", "Forno a lenha"],
    content:
      "Massa fina no centro e borda alta e arejada, com aquele toque fumado do forno a lenha. O salame picante tem força e a burrata fria por cima faz o contraste perfeito. Serviço simpático e rápido. Só tiro meia estrela porque a burrata podia vir um pouco mais generosa.",
  },
  {
    id: "profile-rev-cozido",
    dishId: "dish-amigos-4",
    dishName: "Cozido à Portuguesa",
    restaurant: "Adega dos Sabores",
    city: "Guimarães",
    category: "tradicional",
    gradient: "from-stone-900 via-zinc-900 to-black",
    title: "Domingo bem passado",
    authorName: "Afonso",
    authorInitials: "A",
    rating: 5,
    likesCount: 23,
    layoutVariant: "image-left",
    reviewedAt: "2026-10-12",
    wasRepeat: true,
    tags: ["Tradicional", "Domingo"],
    content:
      "Travessa a transbordar: chouriço, farinheira, morcela, carnes de vaca e porco, couve e cenoura no ponto. O arroz de cozido à parte é obrigatório. Já é a terceira vez que cá venho e continua igual, o que neste prato é o melhor elogio.",
  },
  {
    id: "profile-rev-smash",
    dishId: "dish-burger-smash",
    dishName: "Smash Burger Duplo",
    restaurant: "Smash Club",
    city: "Lisboa",
    category: "hamburguer",
    gradient: "from-orange-950/80 via-zinc-900 to-black",
    title: "Simples e muito bem feito",
    authorName: "Afonso",
    authorInitials: "A",
    rating: 4,
    likesCount: 9,
    layoutVariant: "image-left",
    reviewedAt: "2026-06-03",
    content:
      "Carne com boa crosta, queijo derretido e pão macio. Não reinventa nada, mas faz bem o básico. As batatas podiam vir mais quentes.",
  },
  {
    id: "profile-rev-nata",
    dishId: "dish-pt-5",
    dishName: "Pastel de Nata Artesanal",
    restaurant: "Manteigaria",
    city: "Lisboa",
    category: "sobremesa",
    gradient: "from-yellow-950/80 via-zinc-900 to-black",
    title: "O melhor pastel de nata que comi",
    authorName: "Afonso",
    authorInitials: "A",
    rating: 5,
    likesCount: 31,
    layoutVariant: "image-left",
    reviewedAt: "2025-12-20",
    content:
      "Saído do forno, massa a estalar e creme cremoso sem ser enjoativo. Vale a pena comer ali mesmo, ao balcão.",
  },
];

/** Dishes the demo account has tasted, with the rating given (oldest first). */
const DEMO_TASTED: [string, number][] = [
  ["dish-pt-5", 5],
  ["dish-pt-3", 4.5],
  ["dish-burger-smash", 4],
  ["dish-picanha", 4.5],
  ["dish-tentugal", 5],
  ["dish-arroz-marisco", 4.5],
  ["dish-pt-1", 5],
  ["dish-rojoes", 4],
  ["dish-amigos-5", 4.5],
  ["dish-amigos-2", 4],
  ["dish-amigos-4", 5],
  ["dish-fr-casa", 3.5],
  ["dish-amigos-3", 4.5],
  ["dish-amigos-1", 5],
];

/**
 * Personal data a demo account starts with on its first sign-in on this
 * browser, so the profile is not empty during the demo. Unknown accounts
 * start empty.
 */
export function getDemoSeed(email: string) {
  if (email !== "afonso@letterfood.pt") return {};
  const reviews: Record<string, ReviewItem[]> = {};
  for (const r of PROFILE_REVIEWS) reviews[r.dishId!] = [r];
  return {
    watchedIds: DEMO_TASTED.map(([id]) => id),
    ratings: Object.fromEntries(DEMO_TASTED),
    likedIds: ["dish-amigos-1", "dish-amigos-2", "dish-amigos-3", "dish-amigos-4"],
    watchlistIds: ["dish-pt-4", "dish-sushi-omakase", "dish-cataplana"],
    wantToEatAgainIds: ["dish-amigos-1"],
    followingRestaurantIds: ["rest-taberna-belga", "rest-brasao"],
    followingUserIds: ["friend-mariana", "friend-luisa", "friend-guilherme", "friend-joao"],
    customReviews: reviews,
  };
}
