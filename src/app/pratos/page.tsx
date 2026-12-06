"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, MapPin, SlidersHorizontal } from "lucide-react";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { DishCard } from "@/components/features/home/DishCard";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/motion/Reveal";
import { ALL_DISHES, AVAILABLE_CITIES } from "@/data/catalogData";
import type { DishCategory } from "@/types/homepage";

const CATEGORIES: { value: "all" | DishCategory; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "francesinha", label: "Francesinha" },
  { value: "sushi", label: "Sushi" },
  { value: "pizza", label: "Pizza" },
  { value: "tradicional", label: "Tradicional" },
  { value: "sobremesa", label: "Sobremesa" },
];

/** Lowercase, trim and strip accents so "Évora " matches "evora". */
function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

/**
 * Resolves the free-text location typed in the search bar to a known city.
 * Accepts partial input ("lisb") and extra text ("Porto, Portugal").
 * Returns "all" when empty, or the raw text when no city matches, so the
 * catalog shows no results instead of silently ignoring the location.
 */
function resolveCity(rawLocation: string): string {
  const location = normalizeText(rawLocation);
  if (!location) return "all";
  const match =
    AVAILABLE_CITIES.find((c) => normalizeText(c) === location) ??
    AVAILABLE_CITIES.find((c) => normalizeText(c).startsWith(location)) ??
    AVAILABLE_CITIES.find((c) => location.includes(normalizeText(c)));
  return match ?? rawLocation.trim();
}

function DishesCatalogContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";
  const initialCity = resolveCity(searchParams.get("city") ?? "");

  const [query, setQuery] = useState(initialQuery);
  const [city, setCity] = useState(initialCity);
  const isUnknownCity = city !== "all" && !AVAILABLE_CITIES.includes(city);
  const [category, setCategory] = useState<"all" | DishCategory>("all");
  const [sortBy, setSortBy] = useState<"rating" | "name">("rating");

  const filteredDishes = useMemo(() => {
    return ALL_DISHES.filter((dish) => {
      const matchesCategory = category === "all" || dish.category === category;
      const matchesCity = city === "all" || normalizeText(dish.city) === normalizeText(city);
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q || dish.name.toLowerCase().includes(q) || dish.restaurant.toLowerCase().includes(q);
      return matchesCategory && matchesCity && matchesQuery;
    }).sort((a, b) => {
      if (sortBy === "rating") {
        return (b.rating ?? 0) - (a.rating ?? 0);
      }
      return a.name.localeCompare(b.name);
    });
  }, [category, city, query, sortBy]);

  return (
    <main className="flex-1 py-8 lg:py-12">
      <div className="app-container">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-white/15 mb-8">
            <div>
              <h1 className="text-3xl sm:text-4xl font-semibold text-white">Explorar Pratos</h1>
              <p className="text-sm sm:text-base text-zinc-400 mt-1">
                Descobre os pratos mais bem avaliados por cidade e categoria.
              </p>
            </div>
            <span className="text-sm text-zinc-400">
              {filteredDishes.length}{" "}
              {filteredDishes.length === 1 ? "prato encontrado" : "pratos encontrados"}
            </span>
          </div>
        </Reveal>

        {/* Interactive Filter Bar */}
        <div className="flex flex-col lg:flex-row gap-4 mb-8 bg-[#242328] p-4 rounded-2xl border border-white/10">
          <div className="flex-1 flex items-center gap-2.5 bg-black/40 border border-white/10 rounded-xl px-4 py-2.5">
            <Search className="w-4 h-4 text-zinc-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Pesquisar prato ou restaurante..."
              aria-label="Pesquisar prato ou restaurante"
              className="w-full bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5">
            <MapPin className="w-4 h-4 text-zinc-400" />
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              aria-label="Filtrar por cidade"
              className="bg-transparent text-sm text-white focus:outline-none cursor-pointer"
            >
              <option value="all" className="bg-[#1D1D1D]">
                Todas as cidades
              </option>
              {isUnknownCity && (
                <option value={city} className="bg-[#1D1D1D]">
                  {city}
                </option>
              )}
              {AVAILABLE_CITIES.map((c) => (
                <option key={c} value={c} className="bg-[#1D1D1D]">
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 bg-black/40 border border-white/10 rounded-xl px-3.5 py-2.5">
            <SlidersHorizontal className="w-4 h-4 text-zinc-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "rating" | "name")}
              aria-label="Ordenar pratos"
              className="bg-transparent text-sm text-white focus:outline-none cursor-pointer"
            >
              <option value="rating" className="bg-[#1D1D1D]">
                Melhor avaliados
              </option>
              <option value="name" className="bg-[#1D1D1D]">
                Ordem alfabética
              </option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => setCategory(cat.value)}
              className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                category === cat.value
                  ? "bg-[#FF6B4A] text-white"
                  : "bg-[#242328] text-zinc-300 hover:text-white border border-white/10"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Results Grid */}
        {filteredDishes.length === 0 ? (
          <div className="text-center py-16 bg-[#242328] rounded-2xl border border-white/10">
            <p className="text-zinc-300 text-lg font-medium">
              Nenhum prato encontrado com estes filtros.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCity("all");
                setCategory("all");
              }}
              className="mt-4 px-5 py-2 rounded-full bg-[#FF6B4A] text-white text-sm font-medium cursor-pointer"
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <StaggerGrid className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 lg:gap-5">
            {filteredDishes.map((dish) => (
              <StaggerItem key={dish.id}>
                <DishCard dish={dish} />
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
      </div>
    </main>
  );
}

/** Remount the catalog when the URL search changes so filters follow new searches. */
function DishesCatalogContentWithParams() {
  const searchParams = useSearchParams();
  return <DishesCatalogContent key={searchParams.toString()} />;
}

export default function PratosPage() {
  return (
    <MotionProvider>
      <div className="min-h-screen flex flex-col bg-[#2F2E33] text-white">
        <Navbar />
        <Suspense fallback={<div className="flex-1" />}>
          <DishesCatalogContentWithParams />
        </Suspense>
        <Footer />
      </div>
    </MotionProvider>
  );
}
