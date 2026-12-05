"use client";

import { useMemo, useState } from "react";
import { MapPin, Star, Utensils, UserPlus, Check, CalendarPlus } from "lucide-react";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/motion/Reveal";
import { ReservationModal } from "@/components/features/restaurants/ReservationModal";
import { ALL_RESTAURANTS, type RestaurantItem } from "@/data/catalogData";
import { useLetterFood } from "@/context/LetterFoodContext";

export default function RestaurantesPage() {
  const [selectedCity, setSelectedCity] = useState("all");
  const [reserveTarget, setReserveTarget] = useState<RestaurantItem | null>(null);
  const { followingRestaurantIds, toggleFollowRestaurant } = useLetterFood();

  const cities = useMemo(() => Array.from(new Set(ALL_RESTAURANTS.map((r) => r.city))).sort(), []);

  const filtered = useMemo(
    () =>
      selectedCity === "all"
        ? ALL_RESTAURANTS
        : ALL_RESTAURANTS.filter((r) => r.city === selectedCity),
    [selectedCity],
  );

  return (
    <MotionProvider>
      <div className="min-h-screen flex flex-col bg-[#2F2E33] text-white">
        <Navbar />
        <main className="flex-1 py-8 lg:py-12">
          <div className="app-container">
            <Reveal>
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-white/15 mb-8">
                <div>
                  <h1 className="text-3xl sm:text-4xl font-semibold text-white">
                    Restaurantes Parceiros
                  </h1>
                  <p className="text-sm sm:text-base text-zinc-400 mt-1">
                    Espaços aderentes e casas de referência na comunidade LetterFood.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedCity("all")}
                    className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                      selectedCity === "all"
                        ? "bg-[#FF6B4A] text-white"
                        : "bg-[#242328] text-zinc-300 border border-white/10"
                    }`}
                  >
                    Todas
                  </button>
                  {cities.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setSelectedCity(c)}
                      className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                        selectedCity === c
                          ? "bg-[#FF6B4A] text-white"
                          : "bg-[#242328] text-zinc-300 border border-white/10"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            </Reveal>

            <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((rest) => {
                const isFollowing = followingRestaurantIds.includes(rest.id);
                return (
                  <StaggerItem key={rest.id}>
                    <article className="rounded-2xl bg-[#242328] border border-white/10 hover:border-white/25 p-6 flex flex-col justify-between h-full transition-colors shadow-lg">
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <h2 className="text-xl font-semibold text-white">{rest.name}</h2>
                          <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-black/40 border border-white/10 text-zinc-300">
                            {rest.priceRange}
                          </span>
                        </div>
                        <p className="flex items-center gap-1.5 text-sm text-zinc-400 mt-1.5">
                          <MapPin className="w-4 h-4 text-[#FF6B4A]" />
                          {rest.city}
                        </p>
                        <p className="flex items-center gap-1.5 text-sm text-zinc-300 mt-3">
                          <Utensils className="w-4 h-4 text-zinc-400" />
                          {rest.specialty}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-5 mt-5 border-t border-white/10">
                        <div className="flex items-center gap-3 text-sm">
                          <span className="flex items-center gap-1 font-semibold text-white">
                            <Star className="w-4 h-4 text-[#00E054] fill-[#00E054]" />
                            {rest.rating.toFixed(1)}
                          </span>
                          <span className="text-zinc-500">&bull;</span>
                          <span className="text-zinc-400">{rest.dishesCount} pratos</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setReserveTarget(rest)}
                            className="px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 bg-[#FF6B4A] text-white hover:opacity-90 transition-opacity cursor-pointer"
                          >
                            <CalendarPlus className="w-3.5 h-3.5" />
                            Reservar
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleFollowRestaurant(rest.id)}
                            aria-pressed={isFollowing}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                              isFollowing
                                ? "bg-[#00E054] text-black"
                                : "bg-white/10 text-white hover:bg-white/20"
                            }`}
                          >
                            {isFollowing ? (
                              <>
                                <Check className="w-3.5 h-3.5" />A seguir
                              </>
                            ) : (
                              <>
                                <UserPlus className="w-3.5 h-3.5" />
                                Seguir
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </article>
                  </StaggerItem>
                );
              })}
            </StaggerGrid>
          </div>
        </main>
        <ReservationModal restaurant={reserveTarget} onClose={() => setReserveTarget(null)} />
        <Footer />
      </div>
    </MotionProvider>
  );
}
