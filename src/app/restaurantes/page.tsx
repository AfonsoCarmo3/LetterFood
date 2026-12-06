"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, Star, Store, MapPin, Euro, X } from "lucide-react";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/motion/Reveal";
import { ReservationModal } from "@/components/features/restaurants/ReservationModal";
import { RestaurantCard } from "@/components/features/restaurants/RestaurantCard";
import { MyReservations } from "@/components/features/restaurants/MyReservations";
import { ALL_RESTAURANTS, type RestaurantItem } from "@/data/catalogData";
import { PortugalMap } from "@/components/features/restaurants/PortugalMap";
import { useLetterFood } from "@/context/LetterFoodContext";
import { useToast } from "@/context/ToastContext";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { Select } from "@/components/ui/Select";
import { getOpeningStatus } from "@/lib/openingStatus";
import { useNow } from "@/hooks/useNow";

type PriceFilter = "all" | RestaurantItem["priceRange"];
type SortKey = "rating" | "name" | "dishes";

const chipClass = (active: boolean) =>
  `px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
    active
      ? "bg-[#FF6B4A] text-white"
      : "bg-[#242328] text-zinc-300 hover:text-white border border-white/10"
  }`;

const CITIES = Array.from(new Set(ALL_RESTAURANTS.map((r) => r.city))).sort();
const AVERAGE_RATING =
  ALL_RESTAURANTS.reduce((sum, r) => sum + r.rating, 0) / ALL_RESTAURANTS.length;

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export default function RestaurantesPage() {
  const [query, setQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("all");
  const [price, setPrice] = useState<PriceFilter>("all");
  const [sortBy, setSortBy] = useState<SortKey>("rating");
  const [onlyFollowing, setOnlyFollowing] = useState(false);
  const [onlyOpen, setOnlyOpen] = useState(false);
  const now = useNow();
  const [reserveTarget, setReserveTarget] = useState<RestaurantItem | null>(null);
  const { followingRestaurantIds, toggleFollowRestaurant } = useLetterFood();
  const { showToast } = useToast();
  const { requireAuth } = useAuthGuard();

  const handleFollow = (rest: RestaurantItem) => {
    if (!requireAuth("Inicia sessão para seguir restaurantes.")) return;
    const wasFollowing = followingRestaurantIds.includes(rest.id);
    toggleFollowRestaurant(rest.id);
    showToast(wasFollowing ? `Deixaste de seguir ${rest.name}.` : `A seguir ${rest.name}.`);
  };

  const handleReserve = (rest: RestaurantItem) => {
    if (requireAuth("Inicia sessão para reservar mesa.")) setReserveTarget(rest);
  };

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    return ALL_RESTAURANTS.filter((r) => {
      const matchesQuery =
        !q ||
        [r.name, r.specialty, r.city, ...r.tags].some((field) => normalize(field).includes(q));
      const matchesCity = selectedCity === "all" || r.city === selectedCity;
      const matchesPrice = price === "all" || r.priceRange === price;
      const matchesFollowing = !onlyFollowing || followingRestaurantIds.includes(r.id);
      const state = now ? getOpeningStatus(r.schedule, now).state : "open";
      const matchesOpen = !onlyOpen || state === "open" || state === "closing-soon";
      return matchesQuery && matchesCity && matchesPrice && matchesFollowing && matchesOpen;
    }).sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "dishes") return b.dishesCount - a.dishesCount;
      return b.rating - a.rating;
    });
  }, [query, selectedCity, price, sortBy, onlyFollowing, onlyOpen, now, followingRestaurantIds]);

  const resetFilters = () => {
    setQuery("");
    setSelectedCity("all");
    setPrice("all");
    setOnlyFollowing(false);
    setOnlyOpen(false);
  };

  return (
    <MotionProvider>
      <div className="min-h-screen flex flex-col bg-[#2F2E33] text-white">
        <Navbar />
        <main className="flex-1 py-8 lg:py-12">
          <div className="app-container">
            <Reveal>
              <div className="pb-6 border-b border-white/15 mb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div>
                  <h1 className="text-3xl sm:text-4xl font-semibold text-white">
                    Restaurantes Parceiros
                  </h1>
                  <p className="text-sm sm:text-base text-zinc-400 mt-1">
                    Espaços aderentes e casas de referência na comunidade LetterFood.
                  </p>
                </div>
                <dl className="flex gap-6 text-sm">
                  <div className="flex items-center gap-2">
                    <Store className="w-5 h-5 text-[#FF6B4A]" />
                    <div>
                      <dt className="text-zinc-400 text-xs">Restaurantes</dt>
                      <dd className="font-semibold">{ALL_RESTAURANTS.length}</dd>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-[#FF6B4A]" />
                    <div>
                      <dt className="text-zinc-400 text-xs">Cidades</dt>
                      <dd className="font-semibold">{CITIES.length}</dd>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-[#00E054] fill-[#00E054]" />
                    <div>
                      <dt className="text-zinc-400 text-xs">Média</dt>
                      <dd className="font-semibold">{AVERAGE_RATING.toFixed(1)}</dd>
                    </div>
                  </div>
                </dl>
              </div>
            </Reveal>

            <MyReservations />

            {/* Filter bar */}
            <div className="relative z-30 flex flex-col lg:flex-row gap-3 mb-5 bg-[#242328] p-3 rounded-2xl border border-white/10 shadow-lg">
              <div className="flex-1 flex items-center gap-2.5 bg-black/40 border border-white/10 focus-within:border-[#FF6B4A]/70 rounded-xl px-4 py-2.5 transition-colors">
                <Search className="w-4 h-4 text-zinc-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Pesquisar restaurante, especialidade ou característica..."
                  aria-label="Pesquisar restaurantes"
                  className="w-full bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Limpar pesquisa"
                    className="text-zinc-500 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <Select
                label="Filtrar por cidade"
                value={selectedCity}
                onChange={setSelectedCity}
                icon={<MapPin className="w-4 h-4" />}
                className="lg:w-56"
                options={[
                  { value: "all", label: "Todas as cidades" },
                  ...CITIES.map((c) => ({
                    value: c,
                    label: c,
                    hint: String(ALL_RESTAURANTS.filter((r) => r.city === c).length),
                  })),
                ]}
              />
              <Select
                label="Filtrar por preço"
                value={price}
                onChange={setPrice}
                icon={<Euro className="w-4 h-4" />}
                className="lg:w-44"
                options={[
                  { value: "all", label: "Qualquer preço" },
                  { value: "€", label: "€ · Económico" },
                  { value: "€€", label: "€€ · Médio" },
                  { value: "€€€", label: "€€€ · Premium" },
                ]}
              />
              <Select
                label="Ordenar restaurantes"
                value={sortBy}
                onChange={setSortBy}
                icon={<SlidersHorizontal className="w-4 h-4" />}
                className="lg:w-52"
                options={[
                  { value: "rating", label: "Melhor avaliados" },
                  { value: "dishes", label: "Mais pratos" },
                  { value: "name", label: "Ordem alfabética" },
                ]}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 mb-8">
              <button
                type="button"
                aria-pressed={onlyOpen}
                onClick={() => setOnlyOpen((v) => !v)}
                className={chipClass(onlyOpen)}
              >
                <span className="inline-block w-2 h-2 rounded-full bg-[#00E054] mr-1.5 align-middle" />
                Abertos agora
              </button>
              <button
                type="button"
                aria-pressed={onlyFollowing}
                onClick={() => setOnlyFollowing((v) => !v)}
                className={chipClass(onlyFollowing)}
              >
                Só os que sigo
              </button>
              {selectedCity !== "all" && (
                <button
                  type="button"
                  onClick={() => setSelectedCity("all")}
                  className={`${chipClass(true)} inline-flex items-center gap-1.5`}
                >
                  <MapPin className="w-3.5 h-3.5" /> {selectedCity} <X className="w-3.5 h-3.5" />
                </button>
              )}
              <span className="ml-auto text-sm text-zinc-400">
                {filtered.length}{" "}
                {filtered.length === 1 ? "restaurante encontrado" : "restaurantes encontrados"}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6 items-start">
              <div className="lg:sticky lg:top-28">
                <PortugalMap
                  restaurants={ALL_RESTAURANTS}
                  selectedCity={selectedCity}
                  onSelectCity={setSelectedCity}
                />
              </div>
              <div>
                {filtered.length === 0 ? (
                  <div className="text-center py-16 bg-[#242328] rounded-2xl border border-white/10">
                    <p className="text-zinc-300 text-lg font-medium">
                      Nenhum restaurante encontrado com estes filtros.
                    </p>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="mt-4 px-5 py-2 rounded-full bg-[#FF6B4A] text-white text-sm font-medium cursor-pointer"
                    >
                      Limpar filtros
                    </button>
                  </div>
                ) : (
                  <StaggerGrid
                    key={`${selectedCity}-${price}-${sortBy}-${onlyFollowing}-${onlyOpen}`}
                    className="grid grid-cols-1 md:grid-cols-2 gap-5"
                  >
                    {filtered.map((rest) => (
                      <StaggerItem key={rest.id}>
                        <RestaurantCard
                          restaurant={rest}
                          isFollowing={followingRestaurantIds.includes(rest.id)}
                          onToggleFollow={() => handleFollow(rest)}
                          onReserve={() => handleReserve(rest)}
                        />
                      </StaggerItem>
                    ))}
                  </StaggerGrid>
                )}
              </div>
            </div>
          </div>
        </main>
        <ReservationModal restaurant={reserveTarget} onClose={() => setReserveTarget(null)} />
        <Footer />
      </div>
    </MotionProvider>
  );
}
