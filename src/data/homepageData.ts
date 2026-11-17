import type { DishItem, ReviewItem } from "@/types/homepage";

export const POPULAR_AMIGOS_DISHES: DishItem[] = [
  {
    id: "dish-amigos-1",
    name: "Francesinha Especial",
    imageSrc: "/images/dish-francesinha.png",
    imageAlt: "Prato de Francesinha Especial com ovo e batatas fritas",
    author: {
      name: "Afonso",
      avatarSrc: "/images/avatar-user.png",
      rating: 5,
    },
  },
  {
    id: "dish-amigos-2",
    name: "Combinado de Sushi",
    imageSrc: "/images/dish-sushi.png",
    imageAlt: "Prato de rolos de Sushi e molho de soja",
    author: {
      name: "Afonso",
      avatarSrc: "/images/avatar-user.png",
      rating: 2,
    },
  },
  {
    id: "dish-amigos-3",
    name: "Pizza Pepperoni Artesanal",
    imageSrc: "/images/dish-pizza.png",
    imageAlt: "Pizza artesanal com pepperoni e manjericão fresco",
    author: {
      name: "Afonso",
      avatarSrc: "/images/avatar-user.png",
      rating: 4,
    },
  },
  {
    id: "dish-amigos-4",
    name: "Cozido à Portuguesa",
    imageSrc: "/images/dish-cozido.png",
    imageAlt: "Prato tradicional de Cozido à Portuguesa com carnes e legumes",
    author: {
      name: "Afonso",
      avatarSrc: "/images/avatar-user.png",
      rating: 3,
    },
  },
];

export const POPULAR_PORTUGAL_DISHES: DishItem[] = [
  {
    id: "dish-pt-1",
    name: "Francesinha Especial",
    imageSrc: "/images/dish-francesinha.png",
    imageAlt: "Francesinha tradicional portuguesa",
  },
  {
    id: "dish-pt-2",
    name: "Sushi Uramaki",
    imageSrc: "/images/dish-sushi.png",
    imageAlt: "Combinado de sushi fresco",
  },
  {
    id: "dish-pt-3",
    name: "Pizza Pepperoni",
    imageSrc: "/images/dish-pizza.png",
    imageAlt: "Pizza de pepperoni e mozzarella",
  },
  {
    id: "dish-pt-4",
    name: "Cozido à Portuguesa",
    imageSrc: "/images/dish-cozido.png",
    imageAlt: "Cozido à Portuguesa tradicional",
  },
];

export const LATEST_REVIEWS: ReviewItem[] = [
  {
    id: "rev-francesinha",
    dishName: "Francesinha",
    title: "Francesinha de respeito, mas traz fome!",
    rating: 5,
    imageSrc: "/images/review-francesinha.png",
    imageAlt: "Fotografia da Francesinha da review",
    layoutVariant: "image-left",
    content:
      "Fui ao almoço de sábado e a casa estava cheia, o que já é bom sinal. Pedi a francesinha especial e chegou à mesa a fumegar, coberta de queijo derretido e com um ovo a olhar para mim. Por baixo: bife, linguiça, fiambre e salsicha fresca, tudo no ponto. O molho é o grande destaque: encorpado, com um toque picante na medida certa e um fundo de cerveja que não ofusca o resto. O pão não encharcou logo, o que é meio caminho andado para uma boa francesinha. As batatas fritas eram caseiras e estaladiças, ótimas para limpar o prato. Pontos a melhorar: o atendimento demorou um bocadinho a trazer a conta e o preço (13,50 €) é um pouco acima da média. Mas a qualidade justifica. Voltaria? Sim, mas só quando não tiver nada marcado para a tarde, porque depois disto só apetece uma sesta. Recomendo a quem gosta de molho com personalidade.",
  },
  {
    id: "rev-sushi",
    dishName: "Sushi",
    title: "Sushi fresco e bem feito, só o arroz podia estar mais afinado",
    rating: 2,
    imageSrc: "/images/review-sushi.png",
    imageAlt: "Fotografia dos rolos de sushi da review",
    layoutVariant: "image-right",
    content:
      "Fomos jantar numa sexta e acabámos por optar pelo menu de degustação. O peixe estava fresquíssimo: o salmão derretia na boca e o atum tinha uma cor e uma textura de quem sabe o que faz. O nigiri de dourada com um toque de limão foi a surpresa da noite. Os uramakis de salmão com abacate e cream cheese vieram bem enrolados e com o equilíbrio certo entre ingredientes. O wasabi era a sério (e não aquela pasta verde de tubo), o que agradeci, e o gengibre estava fresco. Pontos a melhorar: o arroz de alguns rolos estava um pouco compacto e morno demais, o que tira ao contraste com o peixe frio. O espaço é pequeno e, com a sala cheia, o ruído sobe bastante. O menu ficou em 24 € por pessoa, o que acho justo para a qualidade. Voltaria? Sim, de preferência a um dia de semana para apanhar o sítio mais calmo.",
  },
];
