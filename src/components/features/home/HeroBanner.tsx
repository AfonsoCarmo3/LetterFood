"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Search, MapPin, ChevronDown, Check } from "lucide-react";
import { HeroParallax } from "@/components/motion/HeroParallax";
import { ALL_DISHES, AVAILABLE_CITIES } from "@/data/catalogData";
import { useLetterFood } from "@/context/LetterFoodContext";
import { useIsClient } from "@/hooks/useIsClient";

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

const DISHES_PER_CITY = new Map(
  AVAILABLE_CITIES.map((city) => [city, ALL_DISHES.filter((d) => d.city === city).length]),
);

interface HeroBannerProps {
  userName?: string;
  defaultLocation?: string;
  defaultDish?: string;
  onSearch?: (location: string, dish: string) => void;
}

export function HeroBanner({
  userName,
  defaultLocation = "",
  defaultDish = "",
  onSearch,
}: HeroBannerProps) {
  const router = useRouter();
  const isClient = useIsClient();
  const { user } = useLetterFood();
  // Explicit prop first (tests), then the signed-in user once hydrated.
  const greetingName = userName ?? (isClient ? user?.name : undefined);
  const [location, setLocation] = useState(defaultLocation);
  const [dish, setDish] = useState(defaultDish);
  const [citiesOpen, setCitiesOpen] = useState(false);
  const [activeCity, setActiveCity] = useState(0);
  const locationRef = useRef<HTMLDivElement>(null);

  const typed = normalize(location);
  const isExactCity = AVAILABLE_CITIES.some((c) => normalize(c) === typed);
  const suggestions =
    !typed || isExactCity
      ? AVAILABLE_CITIES
      : AVAILABLE_CITIES.filter((c) => normalize(c).includes(typed));

  useEffect(() => {
    if (!citiesOpen) return;
    const close = (e: MouseEvent) => {
      if (!locationRef.current?.contains(e.target as Node)) setCitiesOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [citiesOpen]);

  const chooseCity = (city: string) => {
    setLocation(city);
    setCitiesOpen(false);
  };

  const onLocationKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!citiesOpen) setCitiesOpen(true);
      else setActiveCity((i) => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveCity((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && citiesOpen && suggestions[activeCity]) {
      e.preventDefault();
      chooseCity(suggestions[activeCity]);
    } else if (e.key === "Escape") {
      setCitiesOpen(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(location, dish);
      return;
    }
    const params = new URLSearchParams();
    if (location.trim()) params.set("city", location.trim());
    if (dish.trim()) params.set("q", dish.trim());
    const query = params.toString();
    router.push(query ? `/pratos?${query}` : "/pratos");
  };

  return (
    <section className="relative z-20 w-full py-6 lg:py-9">
      <div className="app-container">
        {/* Light Grey Hero Container */}
        <div className="w-full min-h-[360px] lg:min-h-[440px] bg-[#DAD9D9] rounded-[32px] lg:rounded-[56px] flex flex-col items-center justify-center px-6 sm:px-10 lg:px-16 py-12 lg:py-16 shadow-xl transition-all">
          <HeroParallax
            heading={
              <h1 className="text-2xl sm:text-3xl lg:text-[34px] lg:leading-[50px] font-medium text-black text-center max-w-[1080px] mb-8 lg:mb-10">
                {greetingName ? (
                  <>
                    Bem-vindo de volta, <span className="font-semibold">{greetingName}</span>.
                  </>
                ) : (
                  <>Bem-vindo ao LetterFood.</>
                )}{" "}
                O que lhe est&aacute; a apetecer hoje?
              </h1>
            }
            searchBar={
              <form
                onSubmit={handleSubmit}
                className="w-full max-w-[960px] min-h-[64px] lg:h-[80px] bg-black rounded-full flex items-center px-5 sm:px-8 lg:px-10 shadow-2xl relative"
              >
                {/* Location Input with LetterFood-styled city suggestions */}
                <div
                  ref={locationRef}
                  className="relative flex-1 flex items-center gap-2.5 sm:gap-3 pl-1 sm:pl-2"
                >
                  <MapPin
                    className="w-5 h-5 lg:w-6 lg:h-6 text-white/80 flex-shrink-0"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    role="combobox"
                    aria-expanded={citiesOpen}
                    aria-controls="letterfood-cities"
                    aria-autocomplete="list"
                    autoComplete="off"
                    value={location}
                    onChange={(e) => {
                      setLocation(e.target.value);
                      setActiveCity(0);
                      setCitiesOpen(true);
                    }}
                    onFocus={() => setCitiesOpen(true)}
                    onKeyDown={onLocationKeyDown}
                    placeholder="Localização"
                    aria-label="Localização"
                    className="w-full min-w-0 bg-transparent text-white placeholder-zinc-400 font-medium text-base sm:text-lg lg:text-xl focus:outline-none focus:ring-0 select-text"
                  />
                  <button
                    type="button"
                    aria-label="Mostrar cidades"
                    onClick={() => setCitiesOpen((v) => !v)}
                    className="p-1 rounded-full text-zinc-400 hover:text-white cursor-pointer"
                  >
                    <ChevronDown
                      className={`w-5 h-5 transition-transform ${citiesOpen ? "rotate-180 text-[#FF6B4A]" : ""}`}
                    />
                  </button>

                  <AnimatePresence>
                    {citiesOpen && suggestions.length > 0 && (
                      <motion.ul
                        id="letterfood-cities"
                        role="listbox"
                        aria-label="Cidades"
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.15 }}
                        className="absolute left-0 top-full mt-5 w-[min(320px,80vw)] max-h-80 overflow-y-auto rounded-3xl bg-[#1D1D21] border border-white/15 shadow-2xl p-2 z-50 text-left"
                      >
                        <li className="px-3 pt-1.5 pb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
                          Cidades com pratos
                        </li>
                        {suggestions.map((city, index) => {
                          const selected = normalize(city) === typed;
                          return (
                            <li
                              key={city}
                              role="option"
                              aria-selected={selected}
                              onMouseEnter={() => setActiveCity(index)}
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => chooseCity(city)}
                              className={`flex items-center gap-3 px-3 py-2.5 rounded-2xl cursor-pointer ${
                                index === activeCity ? "bg-white/10" : ""
                              }`}
                            >
                              <span className="w-8 h-8 rounded-full bg-[#FF6B4A]/15 text-[#FF6B4A] flex items-center justify-center">
                                <MapPin className="w-4 h-4" />
                              </span>
                              <span className="flex-1">
                                <span
                                  className={`block text-sm font-semibold ${selected ? "text-[#FF6B4A]" : "text-white"}`}
                                >
                                  {city}
                                </span>
                                <span className="block text-xs text-zinc-500">
                                  {DISHES_PER_CITY.get(city)}{" "}
                                  {DISHES_PER_CITY.get(city) === 1 ? "prato" : "pratos"}
                                </span>
                              </span>
                              {selected && <Check className="w-4 h-4 text-[#FF6B4A]" />}
                            </li>
                          );
                        })}
                      </motion.ul>
                    )}
                  </AnimatePresence>
                </div>

                {/* White Vertical Separator */}
                <div
                  className="w-[1.5px] h-[34px] lg:h-[46px] bg-white/50 rounded-full mx-3 sm:mx-5 flex-shrink-0"
                  aria-hidden="true"
                />

                {/* Search Icon & Dish Query Section */}
                <div className="flex-[1.4] flex items-center gap-3 sm:gap-4 pl-1 sm:pl-2">
                  <button
                    type="submit"
                    aria-label="Submeter pesquisa"
                    className="text-white hover:text-[#FF6B4A] transition-colors p-1 cursor-pointer flex-shrink-0"
                  >
                    <Search className="w-5 h-5 lg:w-6 lg:h-6 stroke-[2.2]" />
                  </button>
                  <input
                    type="text"
                    value={dish}
                    onChange={(e) => setDish(e.target.value)}
                    placeholder="Pesquisar prato..."
                    aria-label="Pesquisar prato"
                    className="w-full bg-transparent text-white placeholder-zinc-400 font-medium text-base sm:text-lg lg:text-xl focus:outline-none focus:ring-0 select-text"
                  />
                </div>
              </form>
            }
          />
        </div>
      </div>
    </section>
  );
}
