"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Bookmark, Dices, MapPin, Sparkles, Star } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { Select } from "@/components/ui/Select";
import { OpeningBadge } from "@/components/features/restaurants/OpeningBadge";
import { ALL_DISHES, AVAILABLE_CITIES, getRestaurantForDish } from "@/data/catalogData";
import { CATEGORY_LABELS, getCategoryImage } from "@/data/categoryImages";
import { useLetterFood } from "@/context/LetterFoodContext";
import { useToast } from "@/context/ToastContext";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { formatEuro } from "@/services/checkout/pricing";
import type { DishCategory, DishItem } from "@/types/homepage";

const CARD_HEIGHT = 300;
const SPIN_SECONDS = 2.8;
const CONFETTI_COLORS = ["#FF6B4A", "#00E054", "#40BCF4", "#FFB800", "#FFFFFF"];

interface Spin {
  id: number;
  strip: DishItem[];
  confetti: { x: number; y: number; rotate: number; color: string; delay: number }[];
}

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

/** "Não sabes o que comer?" slot machine: spins through dishes and lands on a suggestion. */
export function DishRoulette() {
  const reduceMotion = useReducedMotion();
  const { watchlistIds, toggleWatchlist } = useLetterFood();
  const { requireAuth } = useAuthGuard();
  const { showToast } = useToast();
  const [city, setCity] = useState("all");
  const [category, setCategory] = useState<"all" | DishCategory>("all");
  const [spin, setSpin] = useState<Spin | null>(null);
  const [spinning, setSpinning] = useState(false);

  const pool = ALL_DISHES.filter(
    (d) => (city === "all" || d.city === city) && (category === "all" || d.category === category),
  );
  const result = spin && !spinning ? spin.strip[spin.strip.length - 1] : null;
  const restaurant = result ? getRestaurantForDish(result) : undefined;
  const categories = (Object.keys(CATEGORY_LABELS) as DishCategory[]).filter((c) =>
    ALL_DISHES.some((d) => d.category === c && (city === "all" || d.city === city)),
  );

  const start = () => {
    if (pool.length === 0 || spinning) return;
    const strip = Array.from({ length: reduceMotion ? 1 : 22 }, () => pick(ALL_DISHES));
    strip.push(pick(pool));
    setSpin({
      id: Date.now(),
      strip,
      confetti: Array.from({ length: 28 }, () => ({
        x: (Math.random() - 0.5) * 520,
        y: -Math.random() * 260 - 40,
        rotate: Math.random() * 540,
        color: pick(CONFETTI_COLORS),
        delay: Math.random() * 0.15,
      })),
    });
    setSpinning(true);
  };

  return (
    <section className="w-full py-6 lg:py-10" aria-labelledby="roulette-title">
      <div className="app-container">
        <Reveal>
          <div className="relative rounded-[32px] lg:rounded-[44px] border border-white/10 bg-[radial-gradient(ellipse_at_top_left,rgba(255,107,74,0.25),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(0,224,84,0.12),transparent_50%)] bg-[#232227] p-6 sm:p-10 lg:p-14">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-10 items-center">
              {/* Controls */}
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] px-3 py-1 rounded-full bg-[#FF6B4A]/15 text-[#FF6B4A] border border-[#FF6B4A]/30">
                  <Sparkles className="w-3.5 h-3.5" /> Roleta do apetite
                </span>
                <h2 id="roulette-title" className="text-3xl sm:text-4xl font-bold text-white mt-4">
                  Não sabes o que comer?
                </h2>
                <p className="text-zinc-400 mt-2 max-w-md">
                  Escolhe a cidade e o tipo de comida (ou não) e deixa a roleta decidir o teu
                  próximo prato.
                </p>

                <div className="relative z-30 mt-6 max-w-xs">
                  <Select
                    label="Cidade da roleta"
                    value={city}
                    onChange={(value) => {
                      setCity(value);
                      setCategory("all");
                    }}
                    icon={<MapPin className="w-4 h-4" />}
                    options={[
                      { value: "all", label: "Qualquer cidade" },
                      ...AVAILABLE_CITIES.map((c) => ({ value: c, label: c })),
                    ]}
                  />
                </div>
                <div
                  className="flex flex-wrap gap-2 mt-4"
                  role="group"
                  aria-label="Tipo de comida da roleta"
                >
                  {(["all", ...categories] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={category === c}
                      onClick={() => setCategory(c)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                        category === c
                          ? "bg-white text-black"
                          : "bg-black/30 text-zinc-300 border border-white/10 hover:text-white"
                      }`}
                    >
                      {c === "all" ? "Surpreende-me" : CATEGORY_LABELS[c]}
                    </button>
                  ))}
                </div>

                <motion.button
                  type="button"
                  onClick={start}
                  disabled={spinning || pool.length === 0}
                  whileHover={reduceMotion ? undefined : { scale: 1.03 }}
                  whileTap={reduceMotion ? undefined : { scale: 0.95 }}
                  className="mt-7 inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#FF6B4A] text-white font-semibold shadow-[0_10px_30px_rgba(255,107,74,0.4)] cursor-pointer disabled:opacity-60 disabled:cursor-wait"
                >
                  <motion.span
                    animate={spinning && !reduceMotion ? { rotate: 360 } : { rotate: 0 }}
                    transition={spinning ? { repeat: Infinity, duration: 0.6, ease: "linear" } : {}}
                    className="flex"
                  >
                    <Dices className="w-5 h-5" />
                  </motion.span>
                  {spinning ? "A girar..." : spin ? "Girar outra vez" : "Girar a roleta"}
                </motion.button>
                <p className="text-xs text-zinc-500 mt-3">
                  {pool.length} {pool.length === 1 ? "prato possível" : "pratos possíveis"}
                </p>
              </div>

              {/* Reel */}
              <div className="relative mx-auto">
                <div
                  className="relative w-[210px] rounded-3xl overflow-hidden border-4 border-[#FF6B4A]/70 bg-black shadow-[0_0_60px_rgba(255,107,74,0.35)]"
                  style={{ height: CARD_HEIGHT }}
                  aria-live="polite"
                >
                  {spin ? (
                    <motion.div
                      key={spin.id}
                      initial={{ y: 0 }}
                      animate={{ y: -(spin.strip.length - 1) * CARD_HEIGHT }}
                      transition={{
                        duration: reduceMotion ? 0 : SPIN_SECONDS,
                        ease: [0.12, 0.8, 0.2, 1],
                      }}
                      onAnimationComplete={() => setSpinning(false)}
                    >
                      {spin.strip.map((dish, i) => (
                        <div
                          key={`${dish.id}-${i}`}
                          className="relative"
                          style={{ height: CARD_HEIGHT }}
                        >
                          <Image
                            src={getCategoryImage(dish.category, dish.id)}
                            alt={i === spin.strip.length - 1 ? dish.name : ""}
                            fill
                            sizes="210px"
                            className="object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />
                          <p className="absolute bottom-3 left-3 right-3 text-sm font-bold text-white leading-tight">
                            {dish.name}
                          </p>
                        </div>
                      ))}
                    </motion.div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center p-5 text-zinc-400">
                      <Dices className="w-12 h-12 text-[#FF6B4A] mb-3" />
                      <p className="text-sm">Carrega em “Girar a roleta”</p>
                    </div>
                  )}
                  {/* glass shine */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-black/30" />
                </div>
                {/* side pointers */}
                <span className="absolute top-1/2 -left-4 -translate-y-1/2 w-0 h-0 border-y-[12px] border-y-transparent border-l-[16px] border-l-[#FF6B4A]" />
                <span className="absolute top-1/2 -right-4 -translate-y-1/2 w-0 h-0 border-y-[12px] border-y-transparent border-r-[16px] border-r-[#FF6B4A]" />

                {/* Confetti burst on landing */}
                <AnimatePresence>
                  {result &&
                    !reduceMotion &&
                    spin!.confetti.map((c, i) => (
                      <motion.span
                        key={`${spin!.id}-${i}`}
                        initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 1 }}
                        animate={{
                          x: c.x,
                          y: [0, c.y, c.y + 220],
                          opacity: [1, 1, 0],
                          rotate: c.rotate,
                        }}
                        transition={{ duration: 1.6, delay: c.delay, ease: "easeOut" }}
                        className="pointer-events-none absolute left-1/2 top-1/2 w-2.5 h-3.5 rounded-sm"
                        style={{ backgroundColor: c.color }}
                      />
                    ))}
                </AnimatePresence>
              </div>

              {/* Result */}
              <div className="min-h-[220px] flex items-center">
                <AnimatePresence mode="wait">
                  {result ? (
                    <motion.div
                      key={`${spin!.id}-result`}
                      initial={{ opacity: 0, x: 30 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ type: "spring", stiffness: 260, damping: 24 }}
                      className="w-full"
                    >
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#00E054]">
                        Hoje vais comer…
                      </p>
                      <h3 className="text-2xl sm:text-3xl font-bold text-white mt-2">
                        {result.name}
                      </h3>
                      <p className="text-zinc-300 mt-1">
                        {result.restaurant} · {result.city}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 mt-3 text-sm">
                        {result.rating && (
                          <span className="flex items-center gap-1 font-bold text-white">
                            <Star className="w-4 h-4 fill-[#00E054] text-[#00E054]" />
                            {result.rating.toFixed(1)}
                          </span>
                        )}
                        {result.price !== undefined && (
                          <span className="text-zinc-300">{formatEuro(result.price)}</span>
                        )}
                        {restaurant && <OpeningBadge schedule={restaurant.schedule} />}
                      </div>
                      <div className="flex flex-wrap gap-2 mt-6">
                        <Link
                          href={`/pratos/${result.id}`}
                          className="px-5 py-2.5 rounded-full bg-white text-black text-sm font-semibold flex items-center gap-1.5 hover:bg-zinc-200"
                        >
                          Ver prato <ArrowRight className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            if (!requireAuth("Inicia sessão para guardar pratos.")) return;
                            const saved = watchlistIds.includes(result.id);
                            toggleWatchlist(result.id);
                            showToast(
                              saved
                                ? "Removido de “Quero provar”."
                                : `${result.name} guardado em “Quero provar”.`,
                            );
                          }}
                          aria-pressed={watchlistIds.includes(result.id)}
                          className={`px-5 py-2.5 rounded-full text-sm font-semibold flex items-center gap-1.5 cursor-pointer ${
                            watchlistIds.includes(result.id)
                              ? "bg-[#40BCF4] text-black"
                              : "bg-white/10 text-white hover:bg-white/20"
                          }`}
                        >
                          <Bookmark className="w-4 h-4" /> Quero provar
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.p
                      key="hint"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-zinc-500 text-sm max-w-xs"
                    >
                      {spinning
                        ? "A escolher entre os melhores pratos da comunidade…"
                        : "A sugestão aparece aqui, com a nota da comunidade e se o restaurante está aberto agora."}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
