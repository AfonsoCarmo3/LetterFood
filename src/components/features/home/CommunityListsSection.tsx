"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, Layers, X, ArrowRight } from "lucide-react";
import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/motion/Reveal";
import { MOTION_DURATION, MOTION_EASE } from "@/components/motion/tokens";
import { getCategoryImage } from "@/data/categoryImages";
import { ALL_DISHES } from "@/data/catalogData";
import { useLetterFood } from "@/context/LetterFoodContext";
import type { CommunityListItem } from "@/types/homepage";

interface CommunityListsSectionProps {
  title?: string;
  moreHref?: string;
  lists: CommunityListItem[];
}

export function CommunityListsSection({
  title = "Listas da Comunidade",
  moreHref = "/listas",
  lists,
}: CommunityListsSectionProps) {
  const shouldReduceMotion = useReducedMotion();
  const { likedListIds, toggleListLike } = useLetterFood();
  const [selectedList, setSelectedList] = useState<CommunityListItem | null>(null);

  const dishesForSelectedList = selectedList
    ? ALL_DISHES.filter((d) => selectedList.categories.includes(d.category)).slice(0, 5)
    : [];

  return (
    <section className="w-full py-5 lg:py-8">
      <div className="app-container">
        <Reveal>
          <div className="flex items-end justify-between pb-3 border-b border-white/15 mb-6">
            <h2 className="text-xl sm:text-2xl lg:text-[28px] font-medium text-white tracking-normal">
              {title}
            </h2>
            <Link
              href={moreHref}
              className="text-sm sm:text-base font-normal text-white/90 hover:text-white underline underline-offset-4 decoration-[#DAD9D9] transition-colors"
            >
              Mais
            </Link>
          </div>
        </Reveal>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-7">
          {lists.map((list) => (
            <StaggerItem key={list.id}>
              <article
                onClick={() => setSelectedList(list)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedList(list);
                  }
                }}
                className="group rounded-[20px] bg-[#242328] border border-white/10 hover:border-white/25 p-5 transition-colors duration-300 shadow-lg cursor-pointer"
              >
                {/* Fanned 3-Poster Stack (Letterboxd Lists Style) */}
                <div className="relative h-[160px] sm:h-[175px] flex items-center justify-center mb-5 overflow-hidden rounded-xl bg-black/30 border border-white/5">
                  {list.categories.map((cat, idx) => {
                    const baseRotate = idx === 0 ? -8 : idx === 2 ? 8 : 0;
                    const baseX = idx === 0 ? -36 : idx === 2 ? 36 : 0;
                    const zIndex = idx === 1 ? 20 : 10;

                    return (
                      <motion.div
                        key={`${list.id}-${cat}-${idx}`}
                        initial={false}
                        whileHover={
                          shouldReduceMotion
                            ? undefined
                            : {
                                rotate: idx === 0 ? -13 : idx === 2 ? 13 : 0,
                                x: idx === 0 ? -48 : idx === 2 ? 48 : 0,
                                y: idx === 1 ? -6 : -2,
                              }
                        }
                        transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE }}
                        style={{
                          rotate: baseRotate,
                          x: baseX,
                          zIndex,
                        }}
                        className="absolute w-[92px] sm:w-[100px] aspect-[2/3] rounded-lg overflow-hidden border border-white/20 shadow-2xl bg-zinc-900"
                      >
                        <Image
                          src={getCategoryImage(cat)}
                          alt={cat}
                          fill
                          className="object-cover"
                          sizes="100px"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                      </motion.div>
                    );
                  })}
                </div>

                {/* List Metadata */}
                <h3 className="text-base sm:text-lg font-semibold text-white group-hover:text-[#FF6B4A] transition-colors line-clamp-1">
                  {list.title}
                </h3>

                <div className="flex items-center justify-between mt-3 text-xs text-zinc-400">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-zinc-700 border border-white/20 flex items-center justify-center">
                      <span className="text-[9px] font-bold text-white">{list.authorInitials}</span>
                    </div>
                    <span className="text-zinc-300 font-medium">{list.authorName}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <Layers className="w-3.5 h-3.5 text-zinc-400" />
                      {list.dishesCount}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleListLike(list.id);
                      }}
                      aria-pressed={likedListIds.includes(list.id)}
                      className={`flex items-center gap-1 cursor-pointer transition-colors ${
                        likedListIds.includes(list.id) ? "text-[#FF6B4A]" : "hover:text-white"
                      }`}
                    >
                      <Heart
                        className={`w-3.5 h-3.5 text-[#FF6B4A] ${
                          likedListIds.includes(list.id) ? "fill-[#FF6B4A]" : "fill-[#FF6B4A]/20"
                        }`}
                      />
                      {list.likesCount + (likedListIds.includes(list.id) ? 1 : 0)}
                    </button>
                  </div>
                </div>
              </article>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </div>

      {/* List Detail Modal */}
      <AnimatePresence>
        {selectedList && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedList(null)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl bg-[#1D1D1D] border border-white/15 rounded-2xl p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#FF6B4A]">
                    Lista de {selectedList.authorName}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-white mt-1">
                    {selectedList.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedList(null)}
                  aria-label="Fechar lista"
                  className="p-2 rounded-full bg-white/5 hover:bg-white/15 text-zinc-300 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="divide-y divide-white/10 my-4 max-h-[360px] overflow-y-auto">
                {dishesForSelectedList.map((dish) => (
                  <Link
                    key={dish.id}
                    href={`/pratos/${dish.id}`}
                    className="flex items-center justify-between py-3 px-2 rounded-xl hover:bg-white/5 transition-colors group"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="relative w-11 h-16 rounded-md overflow-hidden flex-shrink-0 border border-white/10">
                        <Image
                          src={getCategoryImage(dish.category)}
                          alt={dish.name}
                          fill
                          className="object-cover"
                          sizes="44px"
                        />
                      </div>
                      <div>
                        <p className="text-sm sm:text-base font-semibold text-white group-hover:text-[#FF6B4A] transition-colors">
                          {dish.name}
                        </p>
                        <p className="text-xs text-zinc-400">
                          {dish.restaurant} &middot; {dish.city}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-zinc-500 group-hover:text-white transition-colors" />
                  </Link>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
