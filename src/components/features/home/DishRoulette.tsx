"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Bookmark,
  Dices,
  MapPin,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { Select } from "@/components/ui/Select";
import { OpeningBadge } from "@/components/features/restaurants/OpeningBadge";
import { ALL_DISHES, AVAILABLE_CITIES, getRestaurantForDish } from "@/data/catalogData";
import { CATEGORY_LABELS } from "@/data/categories";
import { getDishImage } from "@/data/dishImages";
import { useLetterFood } from "@/context/LetterFoodContext";
import { useToast } from "@/context/ToastContext";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { formatEuro } from "@/services/checkout/pricing";
import type { DishCategory, DishItem } from "@/types/homepage";
import { playTick, playWin, unlockAudio } from "@/lib/rouletteSound";

const CARD_HEIGHT = 400;
const SPIN_SECONDS = 3.2;
const CONFETTI_COLORS = ["#FF6B4A", "#00E054", "#40BCF4", "#FFB800", "#FFFFFF", "#FF8FB1"];

interface ConfettiPiece {
  /** Launch side: two small cannons at the bottom corners of the reel. */
  side: -1 | 1;
  dx: number;
  peak: number;
  fall: number;
  rotate: number;
  flip: number;
  color: string;
  shape: "rect" | "dot" | "ribbon";
  delay: number;
  duration: number;
}

interface Spin {
  id: number;
  strip: DishItem[];
  confetti: ConfettiPiece[];
}

function makeConfetti(): ConfettiPiece[] {
  return Array.from({ length: 64 }, (_, i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    return {
      side,
      // Mostly upwards and inwards, a few fly wide.
      dx: side * (40 + Math.random() * 260) * (Math.random() < 0.25 ? -0.4 : 1),
      peak: -(220 + Math.random() * 260),
      fall: 120 + Math.random() * 220,
      rotate: (Math.random() - 0.5) * 900,
      flip: 360 + Math.random() * 720,
      color: pick(CONFETTI_COLORS),
      shape: pick(["rect", "rect", "dot", "ribbon"] as const),
      delay: Math.random() * 0.25,
      duration: 1.6 + Math.random() * 0.9,
    };
  });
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
  const [soundOn, setSoundOn] = useState(true);
  const lastCard = useRef(0);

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
    if (soundOn) unlockAudio();
    const strip = Array.from({ length: reduceMotion ? 1 : 26 }, () => pick(ALL_DISHES));
    strip.push(pick(pool));
    lastCard.current = 0;
    setSpin({ id: Date.now(), strip, confetti: makeConfetti() });
    setSpinning(true);
  };

  /** One soft click every time a new dish passes the window. */
  const onReelUpdate = (latest: { y?: number | string }) => {
    if (!soundOn || reduceMotion || !spin) return;
    const y = typeof latest.y === "number" ? latest.y : parseFloat(String(latest.y ?? 0));
    const card = Math.floor(-y / CARD_HEIGHT + 0.5);
    if (card !== lastCard.current) {
      lastCard.current = card;
      playTick(1 - card / spin.strip.length);
    }
  };

  const onReelDone = () => {
    setSpinning(false);
    if (soundOn) playWin();
  };

  return (
    <section className="w-full py-6 lg:py-10" aria-labelledby="roulette-title">
      <div className="app-container">
        <Reveal>
          <div className="relative rounded-[32px] lg:rounded-[44px] border border-white/10 bg-[radial-gradient(ellipse_at_top_left,rgba(255,107,74,0.25),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(0,224,84,0.12),transparent_50%)] bg-[#232227] p-6 sm:p-10 lg:p-14">
            <button
              type="button"
              onClick={() => setSoundOn((v) => !v)}
              aria-pressed={soundOn}
              aria-label={soundOn ? "Desligar som da roleta" : "Ligar som da roleta"}
              title={soundOn ? "Som ligado" : "Som desligado"}
              className="absolute top-5 right-5 w-9 h-9 rounded-full flex items-center justify-center bg-black/30 border border-white/10 text-zinc-400 hover:text-white cursor-pointer transition-colors"
            >
              {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-10 lg:gap-12 items-center">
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
                {/* No key change here: remounting the frame would restart the reel (re-spin). */}
                <motion.div
                  initial={false}
                  animate={result && !reduceMotion ? { scale: [1, 1.035, 1] } : { scale: 1 }}
                  transition={{ duration: 0.45, ease: "easeOut" }}
                  className={`relative w-[270px] sm:w-[320px] lg:w-[340px] rounded-[28px] overflow-hidden border-4 bg-black transition-[border-color,box-shadow] duration-500 ${
                    result
                      ? "border-[#00E054]/80 shadow-[0_0_80px_rgba(0,224,84,0.35)]"
                      : "border-[#FF6B4A]/70 shadow-[0_0_70px_rgba(255,107,74,0.35)]"
                  }`}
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
                      onUpdate={onReelUpdate}
                      onAnimationComplete={onReelDone}
                    >
                      {spin.strip.map((dish, i) => (
                        <div
                          key={`${dish.id}-${i}`}
                          className="relative"
                          style={{ height: CARD_HEIGHT }}
                        >
                          <Image
                            src={getDishImage(dish)}
                            alt={i === spin.strip.length - 1 ? dish.name : ""}
                            fill
                            sizes="340px"
                            className="object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />
                          <div className="absolute bottom-4 left-4 right-4">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
                              {CATEGORY_LABELS[dish.category]} · {dish.city}
                            </p>
                            <p className="text-lg font-bold text-white leading-tight mt-0.5">
                              {dish.name}
                            </p>
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center p-6 text-zinc-400">
                      <motion.span
                        animate={reduceMotion ? undefined : { rotate: [0, -12, 12, 0] }}
                        transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 1.2 }}
                        className="flex"
                      >
                        <Dices className="w-14 h-14 text-[#FF6B4A] mb-3" />
                      </motion.span>
                      <p className="text-sm">Carrega em “Girar a roleta”</p>
                    </div>
                  )}
                  {/* glass shine + window shading, like a real slot reel */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/45" />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/12 via-transparent to-transparent" />
                </motion.div>
                {/* side pointers */}
                <span className="absolute top-1/2 -left-5 -translate-y-1/2 w-0 h-0 border-y-[14px] border-y-transparent border-l-[18px] border-l-[#FF6B4A]" />
                <span className="absolute top-1/2 -right-5 -translate-y-1/2 w-0 h-0 border-y-[14px] border-y-transparent border-r-[18px] border-r-[#FF6B4A]" />

                {/* Landing: soft glow ring + confetti from two cannons at the bottom corners */}
                <AnimatePresence>
                  {result && !reduceMotion && (
                    <motion.span
                      key={`${spin!.id}-ring`}
                      initial={{ opacity: 0.7, scale: 0.9 }}
                      animate={{ opacity: 0, scale: 1.35 }}
                      transition={{ duration: 0.9, ease: "easeOut" }}
                      className="pointer-events-none absolute inset-0 rounded-[28px] border-2 border-[#00E054]"
                    />
                  )}
                </AnimatePresence>
                <div className="pointer-events-none absolute inset-0 z-10" aria-hidden="true">
                  <AnimatePresence>
                    {result &&
                      !reduceMotion &&
                      spin!.confetti.map((c, i) => (
                        <motion.span
                          key={`${spin!.id}-${i}`}
                          initial={{ x: 0, y: 0, opacity: 1, rotate: 0, rotateX: 0 }}
                          animate={{
                            x: [0, c.dx * 0.7, c.dx],
                            y: [0, c.peak, c.peak + c.fall],
                            opacity: [1, 1, 0],
                            rotate: c.rotate,
                            rotateX: c.flip,
                          }}
                          exit={{ opacity: 0 }}
                          transition={{
                            duration: c.duration,
                            delay: c.delay,
                            times: [0, 0.45, 1],
                            ease: ["easeOut", "easeIn"],
                          }}
                          className={`absolute bottom-6 ${c.side < 0 ? "left-4" : "right-4"} ${
                            c.shape === "dot"
                              ? "w-2 h-2 rounded-full"
                              : c.shape === "ribbon"
                                ? "w-1.5 h-5 rounded-full"
                                : "w-2.5 h-3.5 rounded-[2px]"
                          }`}
                          style={{ backgroundColor: c.color }}
                        />
                      ))}
                  </AnimatePresence>
                </div>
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
