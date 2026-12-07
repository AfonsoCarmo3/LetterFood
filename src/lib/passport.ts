import { ALL_DISHES, AVAILABLE_CITIES } from "@/data/catalogData";
import type { DishCategory, DishItem } from "@/types/homepage";

/**
 * "Passaporte Gastronómico": a stamp for every city where the user tasted a dish,
 * levels by number of stamps and achievements. Pure functions over the user's data.
 */

export type Region = "Norte" | "Centro" | "Lisboa" | "Alentejo" | "Algarve";

export const REGION_ORDER: Region[] = ["Norte", "Centro", "Lisboa", "Alentejo", "Algarve"];

const CITY_REGION: Record<string, Region> = {
  Braga: "Norte",
  Porto: "Norte",
  Matosinhos: "Norte",
  Guimarães: "Norte",
  "Viana do Castelo": "Norte",
  "Póvoa de Varzim": "Norte",
  Bragança: "Norte",
  Mirandela: "Norte",
  Chaves: "Norte",
  "Vila Real": "Norte",
  Aveiro: "Centro",
  Coimbra: "Centro",
  Viseu: "Centro",
  Leiria: "Centro",
  Nazaré: "Centro",
  Peniche: "Centro",
  Seia: "Centro",
  Ovar: "Centro",
  Lisboa: "Lisboa",
  Sintra: "Lisboa",
  Cascais: "Lisboa",
  Setúbal: "Lisboa",
  Évora: "Alentejo",
  Beja: "Alentejo",
  Faro: "Algarve",
  Lagos: "Algarve",
};

/** Inland cities, for the "Alma do Interior" achievement. */
const INTERIOR_CITIES = new Set([
  "Bragança",
  "Mirandela",
  "Chaves",
  "Vila Real",
  "Viseu",
  "Seia",
  "Évora",
  "Beja",
]);

export function regionOf(city: string): Region {
  return CITY_REGION[city] ?? "Centro";
}

export interface CityStamp {
  city: string;
  region: Region;
  /** Tasted dishes in this city (empty = stamp still locked). */
  tasted: DishItem[];
  /** Best rated dish of the city, suggested to unlock the stamp. */
  suggestion: DishItem;
  unlocked: boolean;
}

export interface PassportLevel {
  name: string;
  min: number;
  emoji: string;
}

export const LEVELS: PassportLevel[] = [
  { name: "Provador Curioso", min: 0, emoji: "🥄" },
  { name: "Garfo Viajante", min: 3, emoji: "🍴" },
  { name: "Garfo de Prata", min: 7, emoji: "🥈" },
  { name: "Garfo de Ouro", min: 13, emoji: "🥇" },
  { name: "Lenda do Tacho", min: 20, emoji: "👑" },
];

export interface Achievement {
  id: string;
  title: string;
  description: string;
  emoji: string;
  progress: number;
  goal: number;
  done: boolean;
}

export function buildStamps(watchedIds: string[]): CityStamp[] {
  const tasted = new Set(watchedIds);
  return AVAILABLE_CITIES.map((city) => {
    const dishes = ALL_DISHES.filter((d) => d.city === city);
    const best = [...dishes].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))[0];
    const mine = dishes.filter((d) => tasted.has(d.id));
    return {
      city,
      region: regionOf(city),
      tasted: mine,
      suggestion: best,
      unlocked: mine.length > 0,
    };
  }).sort(
    (a, b) =>
      REGION_ORDER.indexOf(a.region) - REGION_ORDER.indexOf(b.region) ||
      a.city.localeCompare(b.city),
  );
}

export function levelFor(stampCount: number): {
  current: PassportLevel;
  next: PassportLevel | null;
  /** 0–1 progress towards the next level. */
  progress: number;
} {
  let index = 0;
  LEVELS.forEach((l, i) => {
    if (stampCount >= l.min) index = i;
  });
  const current = LEVELS[Math.max(index, 0)];
  const next = LEVELS[index + 1] ?? null;
  const progress = next ? (stampCount - current.min) / (next.min - current.min) : 1;
  return { current, next, progress };
}

function countCategory(dishes: DishItem[], category: DishCategory): number {
  return dishes.filter((d) => d.category === category).length;
}

export function buildAchievements(
  watchedIds: string[],
  stamps: CityStamp[],
  reviewCount: number,
): Achievement[] {
  const tasted = ALL_DISHES.filter((d) => watchedIds.includes(d.id));
  const regions = new Set(stamps.filter((s) => s.unlocked).map((s) => s.region));
  const interior = stamps.filter((s) => INTERIOR_CITIES.has(s.city) && s.unlocked).length;
  const items: Omit<Achievement, "done">[] = [
    {
      id: "francesinha",
      title: "Rei da Francesinha",
      description: "Prova 3 francesinhas diferentes.",
      emoji: "🥪",
      progress: countCategory(tasted, "francesinha"),
      goal: 3,
    },
    {
      id: "mar",
      title: "Lobo do Mar",
      description: "Prova 5 pratos de peixe ou marisco.",
      emoji: "🐙",
      progress: countCategory(tasted, "marisco"),
      goal: 5,
    },
    {
      id: "doce",
      title: "Doce Tentação",
      description: "Prova 4 sobremesas regionais.",
      emoji: "🍮",
      progress: countCategory(tasted, "sobremesa"),
      goal: 4,
    },
    {
      id: "norte-sul",
      title: "De Norte a Sul",
      description: "Ganha carimbos em 4 regiões diferentes.",
      emoji: "🧭",
      progress: regions.size,
      goal: 4,
    },
    {
      id: "interior",
      title: "Alma do Interior",
      description: "Ganha carimbos em 3 cidades do interior.",
      emoji: "⛰️",
      progress: interior,
      goal: 3,
    },
    {
      id: "critico",
      title: "Crítico de Serviço",
      description: "Escreve 5 reviews.",
      emoji: "✍️",
      progress: reviewCount,
      goal: 5,
    },
    {
      id: "explorador",
      title: "Explorador",
      description: "Junta 10 carimbos de cidades.",
      emoji: "🗺️",
      progress: stamps.filter((s) => s.unlocked).length,
      goal: 10,
    },
    {
      id: "petisqueiro",
      title: "Petisqueiro",
      description: "Prova 3 petiscos ou sandes.",
      emoji: "🍻",
      progress: countCategory(tasted, "petiscos"),
      goal: 3,
    },
  ];
  return items.map((a) => ({
    ...a,
    progress: Math.min(a.progress, a.goal),
    done: a.progress >= a.goal,
  }));
}

/** A locked city near the user's unlocked ones (same region first), as a next step. */
export function nextStampSuggestion(stamps: CityStamp[]): CityStamp | null {
  const locked = stamps.filter((s) => !s.unlocked);
  if (locked.length === 0) return null;
  const regions = new Set(stamps.filter((s) => s.unlocked).map((s) => s.region));
  return (
    locked
      .filter((s) => regions.has(s.region))
      .sort((a, b) => (b.suggestion.rating ?? 0) - (a.suggestion.rating ?? 0))[0] ??
    [...locked].sort((a, b) => (b.suggestion.rating ?? 0) - (a.suggestion.rating ?? 0))[0]
  );
}
