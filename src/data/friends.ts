/**
 * The LetterFood community the demo profile interacts with. These are the
 * members of the project team (a small easter egg).
 */
export interface FriendProfile {
  id: string;
  name: string;
  initials: string;
  city: string;
  /** Favourite category, shown in the followers list. */
  bio: string;
  /** Avatar background (Tailwind classes). */
  color: string;
}

export const FRIENDS: FriendProfile[] = [
  {
    id: "friend-mariana",
    name: "Mariana Esteves",
    initials: "ME",
    city: "Braga",
    bio: "Caçadora de marisco e de esplanadas com vista.",
    color: "from-rose-500 to-orange-400",
  },
  {
    id: "friend-luisa",
    name: "Luísa Marques",
    initials: "LM",
    city: "Porto",
    bio: "Sushi ao jantar, pastel de nata ao pequeno-almoço.",
    color: "from-sky-500 to-indigo-500",
  },
  {
    id: "friend-gustavo",
    name: "Gustavo Von Hafe",
    initials: "GV",
    city: "Guimarães",
    bio: "Hambúrgueres, brasas e tudo o que leve molho.",
    color: "from-amber-500 to-red-500",
  },
  {
    id: "friend-guilherme",
    name: "Guilherme Almeida",
    initials: "GA",
    city: "Braga",
    bio: "Em missão para encontrar a melhor francesinha do país.",
    color: "from-emerald-500 to-teal-500",
  },
  {
    id: "friend-joao",
    name: "João Carmo",
    initials: "JC",
    city: "Porto",
    bio: "Cozinha tradicional portuguesa, sem pressas.",
    color: "from-violet-500 to-fuchsia-500",
  },
];

export function getFriendById(id: string): FriendProfile | undefined {
  return FRIENDS.find((f) => f.id === id);
}

export function getFriendByName(name: string): FriendProfile | undefined {
  return FRIENDS.find((f) => f.name === name);
}
