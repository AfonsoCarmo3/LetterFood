"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin } from "lucide-react";
import { HeroParallax } from "@/components/motion/HeroParallax";
import { AVAILABLE_CITIES } from "@/data/catalogData";
import { useLetterFood } from "@/context/LetterFoodContext";
import { useIsClient } from "@/hooks/useIsClient";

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
    <section className="w-full py-6 lg:py-9">
      <div className="app-container">
        {/* Light Grey Hero Container */}
        <div className="w-full min-h-[360px] lg:min-h-[440px] bg-[#DAD9D9] rounded-[32px] lg:rounded-[56px] flex flex-col items-center justify-center px-6 sm:px-10 lg:px-16 py-12 lg:py-16 shadow-xl transition-all overflow-hidden">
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
                {/* Location Input Section with MapPin icon */}
                <div className="flex-1 flex items-center gap-2.5 sm:gap-3 pl-1 sm:pl-2">
                  <MapPin
                    className="w-5 h-5 lg:w-6 lg:h-6 text-white/80 flex-shrink-0"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Localização"
                    list="letterfood-cities"
                    aria-label="Localização"
                    className="w-full bg-transparent text-white placeholder-zinc-400 font-medium text-base sm:text-lg lg:text-xl focus:outline-none focus:ring-0 select-text"
                  />
                  <datalist id="letterfood-cities">
                    {AVAILABLE_CITIES.map((city) => (
                      <option key={city} value={city} />
                    ))}
                  </datalist>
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
