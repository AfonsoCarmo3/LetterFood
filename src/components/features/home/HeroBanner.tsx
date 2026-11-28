"use client";

import { useState } from "react";
import { Search, MapPin } from "lucide-react";

interface HeroBannerProps {
  userName?: string;
  defaultLocation?: string;
  defaultDish?: string;
  onSearch?: (location: string, dish: string) => void;
}

export function HeroBanner({
  userName = "Afonso",
  defaultLocation = "Braga",
  defaultDish = "Francesinha",
  onSearch,
}: HeroBannerProps) {
  const [location, setLocation] = useState(defaultLocation);
  const [dish, setDish] = useState(defaultDish);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(location, dish);
    }
  };

  return (
    <section className="w-full py-5 lg:py-7">
      <div className="app-container">
        {/* Light Grey Hero Container */}
        <div className="w-full min-h-[240px] lg:min-h-[290px] bg-[#DAD9D9] rounded-[28px] lg:rounded-[40px] flex flex-col items-center justify-center px-6 py-7 lg:py-9 shadow-lg transition-all">
          {/* Welcome Greeting */}
          <h1 className="text-xl sm:text-2xl lg:text-[27px] lg:leading-[38px] font-medium text-black text-center max-w-[880px] mb-5 lg:mb-7">
            Bem-vindo de volta, <span className="font-semibold">{userName}</span>. O que lhe
            est&aacute; a apetecer hoje?
          </h1>

          {/* Search Pill */}
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-[820px] min-h-[54px] lg:h-[64px] bg-black rounded-full flex items-center px-4 sm:px-6 lg:px-8 shadow-xl relative"
          >
            {/* Location Input Section with MapPin icon */}
            <div className="flex-1 flex items-center gap-2 pl-1 sm:pl-2">
              <MapPin
                className="w-4 h-4 lg:w-5 lg:h-5 text-white/80 flex-shrink-0"
                aria-hidden="true"
              />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Localização"
                aria-label="Localização"
                className="w-full bg-transparent text-white placeholder-zinc-400 font-medium text-sm sm:text-base lg:text-lg focus:outline-none focus:ring-0 select-text"
              />
            </div>

            {/* White Vertical Separator */}
            <div
              className="w-[1.5px] h-[28px] lg:h-[34px] bg-white/50 rounded-full mx-2 sm:mx-4 flex-shrink-0"
              aria-hidden="true"
            />

            {/* Search Icon & Dish Query Section */}
            <div className="flex-[1.4] flex items-center gap-2.5 sm:gap-3 pl-1 sm:pl-2">
              <button
                type="submit"
                aria-label="Submeter pesquisa"
                className="text-white hover:text-[#FF6B4A] transition-colors p-1 cursor-pointer flex-shrink-0"
              >
                <Search className="w-4 h-4 lg:w-5 lg:h-5 stroke-[2.2]" />
              </button>
              <input
                type="text"
                value={dish}
                onChange={(e) => setDish(e.target.value)}
                placeholder="Pesquisar prato..."
                aria-label="Pesquisar prato"
                className="w-full bg-transparent text-white placeholder-zinc-400 font-medium text-sm sm:text-base lg:text-lg focus:outline-none focus:ring-0 select-text"
              />
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
