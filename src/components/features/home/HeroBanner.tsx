"use client";

import { useState } from "react";
import { Search } from "lucide-react";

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
    <section className="w-full px-4 sm:px-6 lg:px-12 pt-8 lg:pt-14 pb-12 lg:pb-16">
      {/* Light Grey Hero Container */}
      <div className="max-w-[1820px] mx-auto min-h-[460px] lg:min-h-[640px] bg-[#DAD9D9] rounded-[40px] lg:rounded-[70px] flex flex-col items-center justify-center px-6 py-12 lg:py-20 shadow-xl transition-all">
        {/* Welcome Greeting */}
        <h1 className="text-2xl sm:text-3xl lg:text-[38px] lg:leading-[56px] font-medium text-black text-center max-w-[1200px] mb-8 lg:mb-14">
          Bem-vindo de volta, <span className="font-semibold">{userName}</span>. O que lhe
          est&aacute; a apetecer hoje?
        </h1>

        {/* Search Pill */}
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-[1150px] min-h-[85px] lg:h-[120px] bg-black rounded-[45px] lg:rounded-[70px] flex items-center px-6 lg:px-12 shadow-2xl relative"
        >
          {/* Location Input Section */}
          <div className="flex-1 flex items-center justify-center">
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Localização"
              aria-label="Localização"
              className="w-full bg-transparent text-center text-white placeholder-zinc-400 font-medium text-xl sm:text-2xl lg:text-[28px] focus:outline-none focus:ring-0 select-text"
            />
          </div>

          {/* White Vertical Separator */}
          <div
            className="w-[2px] h-[50px] lg:h-[75px] bg-white rounded-full mx-3 lg:mx-6 flex-shrink-0"
            aria-hidden="true"
          />

          {/* Search Icon & Dish Query Section */}
          <div className="flex-[1.5] flex items-center gap-3 lg:gap-4 pl-2 lg:pl-4">
            <button
              type="submit"
              aria-label="Submeter pesquisa"
              className="text-white hover:text-[#FF6B4A] transition-colors p-1 cursor-pointer flex-shrink-0"
            >
              <Search className="w-7 h-7 lg:w-9 lg:h-9 stroke-[2.2]" />
            </button>
            <input
              type="text"
              value={dish}
              onChange={(e) => setDish(e.target.value)}
              placeholder="Pesquisar prato..."
              aria-label="Pesquisar prato"
              className="w-full bg-transparent text-white placeholder-zinc-400 font-medium text-xl sm:text-2xl lg:text-[28px] focus:outline-none focus:ring-0 select-text"
            />
          </div>
        </form>
      </div>
    </section>
  );
}
