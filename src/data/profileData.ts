import type { DishItem, ReviewItem } from "@/types/homepage";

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

export const FAVORITE_DISHES: DishItem[] = [
  {
    id: "fav-1",
    name: "Francesinha Especial",
    restaurant: "Taberna Belga",
    city: "Braga",
    category: "francesinha",
    gradient: "from-amber-950/80 via-zinc-900 to-black",
    accentColor: "#FF6B4A",
    rating: 4.8,
  },
  {
    id: "fav-2",
    name: "Combinado Sushi Tokusen",
    restaurant: "Shari Bar",
    city: "Porto",
    category: "sushi",
    gradient: "from-teal-950/80 via-zinc-900 to-black",
    accentColor: "#00E054",
    rating: 4.5,
  },
  {
    id: "fav-3",
    name: "Pizza Diavola & Burrata",
    restaurant: "Il Forno",
    city: "Braga",
    category: "pizza",
    gradient: "from-red-950/80 via-zinc-900 to-black",
    accentColor: "#FFB800",
    rating: 4.6,
  },
  {
    id: "fav-4",
    name: "Cozido à Portuguesa",
    restaurant: "Adega dos Sabores",
    city: "Guimarães",
    category: "tradicional",
    gradient: "from-stone-900 via-zinc-900 to-black",
    accentColor: "#EF4444",
    rating: 4.7,
  },
];

export const RECENT_ACTIVITY_DISHES: DishItem[] = [
  {
    id: "act-1",
    name: "Francesinha Especial",
    restaurant: "Taberna Belga",
    city: "Braga",
    category: "francesinha",
    gradient: "from-amber-950/80 via-zinc-900 to-black",
    accentColor: "#FF6B4A",
    rating: 4.8,
    author: {
      name: "Afonso",
      initials: "JC",
      rating: 5,
    },
  },
  {
    id: "act-2",
    name: "Combinado Sushi Tokusen",
    restaurant: "Shari Bar",
    city: "Porto",
    category: "sushi",
    gradient: "from-teal-950/80 via-zinc-900 to-black",
    accentColor: "#00E054",
    rating: 4.5,
    author: {
      name: "Afonso",
      initials: "JC",
      rating: 4,
    },
  },
  {
    id: "act-3",
    name: "Pizza Diavola & Burrata",
    restaurant: "Il Forno",
    city: "Braga",
    category: "pizza",
    gradient: "from-red-950/80 via-zinc-900 to-black",
    accentColor: "#FFB800",
    rating: 4.6,
    author: {
      name: "Afonso",
      initials: "JC",
      rating: 4,
    },
  },
  {
    id: "act-4",
    name: "Cozido à Portuguesa",
    restaurant: "Adega dos Sabores",
    city: "Guimarães",
    category: "tradicional",
    gradient: "from-stone-900 via-zinc-900 to-black",
    accentColor: "#EF4444",
    rating: 4.7,
    author: {
      name: "Afonso",
      initials: "JC",
      rating: 5,
    },
  },
];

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
