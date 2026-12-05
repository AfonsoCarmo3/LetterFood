import type { DishItem, ReviewItem } from "@/types/homepage";
import { POPULAR_AMIGOS_DISHES, POPULAR_PORTUGAL_DISHES } from "./homepageData";

export interface ProfileStat {
  label: string;
  value: number;
}

export const PROFILE_STATS: ProfileStat[] = [
  { value: 140, label: "Comidas" },
  { value: 6, label: "Este ano" },
  { value: 7, label: "A seguir" },
  { value: 7, label: "Seguidores" },
];

export const PROFILE_USER = {
  name: "Afonso",
  initials: "JC",
};

/**
 * Profile dishes reference real catalog dishes (same ids as ALL_DISHES) so
 * that clicking a poster opens its /pratos/[id] page instead of "not found".
 */
const FAVORITE_DISH_IDS = ["dish-amigos-1", "dish-amigos-2", "dish-amigos-3", "dish-amigos-4"];

/** Recent activity: catalog dish id + the rating Afonso gave it. */
const RECENT_ACTIVITY: { dishId: string; rating: number }[] = [
  { dishId: "dish-amigos-1", rating: 5 },
  { dishId: "dish-amigos-2", rating: 4 },
  { dishId: "dish-amigos-3", rating: 4 },
  { dishId: "dish-amigos-4", rating: 5 },
];

function findCatalogDish(id: string): DishItem {
  const dish = [...POPULAR_AMIGOS_DISHES, ...POPULAR_PORTUGAL_DISHES].find((d) => d.id === id);
  if (!dish) throw new Error(`Profile references unknown dish id "${id}"`);
  return dish;
}

// Favorites are shown without the friend's review badge.
export const FAVORITE_DISHES: DishItem[] = FAVORITE_DISH_IDS.map((id) => ({
  ...findCatalogDish(id),
  author: undefined,
}));

export const RECENT_ACTIVITY_DISHES: DishItem[] = RECENT_ACTIVITY.map(({ dishId, rating }) => ({
  ...findCatalogDish(dishId),
  author: { name: PROFILE_USER.name, initials: PROFILE_USER.initials, rating },
}));

export const PROFILE_REVIEWS: ReviewItem[] = [
  {
    id: "profile-rev-francesinha",
    dishName: "Francesinha Especial",
    restaurant: "Taberna Belga",
    city: "Braga",
    category: "francesinha",
    gradient: "from-amber-950/80 via-zinc-900 to-black",
    title: "Francesinha de respeito, mas traz fome!",
    authorName: "Afonso",
    authorInitials: "JC",
    rating: 5,
    likesCount: 42,
    layoutVariant: "image-left",
    content:
      "Fui ao almoço de sábado e a casa estava cheia, o que já é bom sinal. Pedi a francesinha especial e chegou à mesa a fumegar, coberta de queijo derretido e com um ovo a olhar para mim. Por baixo: bife, linguiça, fiambre e salsicha fresca, tudo no ponto. O molho é o grande destaque: encorpado, com um toque picante na medida certa e um fundo de cerveja que não ofusca o resto. O pão não encharcou logo, o que é meio caminho andado para uma boa francesinha. As batatas fritas eram caseiras e estaladiças, ótimas para limpar o prato. Pontos a melhorar: o atendimento demorou um bocadinho a trazer a conta e o preço (13,50 €) é um pouco acima da média. Mas a qualidade justifica. Voltaria? Sim, mas só quando não tiver nada marcado para a tarde, porque depois disto só apetece uma sesta. Recomendo a quem gosta de molho com personalidade.",
  },
  {
    id: "profile-rev-sushi",
    dishName: "Menu Degustação Tokusen",
    restaurant: "Shari Sushi Bar",
    city: "Porto",
    category: "sushi",
    gradient: "from-teal-950/80 via-zinc-900 to-black",
    title: "Sushi fresco e bem feito, só o arroz podia estar mais afinado",
    authorName: "Afonso",
    authorInitials: "JC",
    rating: 3,
    likesCount: 28,
    layoutVariant: "image-right",
    content:
      "Fomos jantar numa sexta e acabámos por optar pelo menu de degustação. O peixe estava fresquíssimo: o salmão derretia na boca e o atum tinha uma cor e uma textura de quem sabe o que faz. O nigiri de dourada com um toque de limão foi a surpresa da noite. Os uramakis de salmão com abacate e cream cheese vieram bem enrolados e com o equilíbrio certo entre ingredientes. O wasabi era a sério (e não aquela pasta verde de tubo), o que agradeci, e o gengibre estava fresco. Pontos a melhorar: o arroz de alguns rolos estava um pouco compacto e morno demais, o que tira ao contraste com o peixe frio. O espaço é pequeno e, com a sala cheia, o ruído sobe bastante. O menu ficou em 24 € por pessoa, o que acho justo para a qualidade. Voltaria? Sim, de preferência a um dia de semana para apanhar o sítio mais calmo.",
  },
];
