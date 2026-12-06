"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Heart, Layers, Star } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { getCategoryImage } from "@/data/categoryImages";
import { formatEuro } from "@/services/checkout/pricing";
import type { DishItem } from "@/types/homepage";

interface ListPreviewModalProps {
  open: boolean;
  onClose: () => void;
  eyebrow: string;
  title: string;
  description?: string;
  authorName: string;
  authorInitials: string;
  /** Dishes in ranking order (#1 first). */
  dishes: DishItem[];
  likes?: { count: number; liked: boolean; onToggle: () => void };
  /** Buttons for the footer (e.g. "Abrir lista", "Editar"). */
  actions?: ReactNode;
  emptyMessage?: string;
}

const MEDALS = ["bg-[#FFB800] text-black", "bg-zinc-300 text-black", "bg-[#CD7F32] text-black"];

/** Pop-up with a list's dishes as a ranked poster grid (no long scrolling table). */
export function ListPreviewModal({
  open,
  onClose,
  eyebrow,
  title,
  description,
  authorName,
  authorInitials,
  dishes,
  likes,
  actions,
  emptyMessage = "Esta lista ainda não tem pratos.",
}: ListPreviewModalProps) {
  const reduceMotion = useReducedMotion();
  const cities = new Set(dishes.map((d) => d.city)).size;
  const cover = dishes[0];

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      eyebrow={eyebrow}
      title={title}
      description={description}
      cover={
        cover && (
          <div className="relative h-28 sm:h-36 overflow-hidden">
            <div className="absolute inset-0 grid grid-cols-3">
              {dishes.slice(0, 3).map((d) => (
                <div key={d.id} className="relative">
                  <Image
                    src={getCategoryImage(d.category, d.id)}
                    alt=""
                    fill
                    sizes="33vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
            <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-[#1D1D21]/70 to-[#1D1D21]" />
          </div>
        )
      }
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4 text-sm text-zinc-400">
            <span className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-zinc-700 border border-white/20 flex items-center justify-center text-[10px] font-bold text-white">
                {authorInitials}
              </span>
              <span className="text-zinc-200 font-medium">{authorName}</span>
            </span>
            <span className="flex items-center gap-1">
              <Layers className="w-4 h-4" /> {dishes.length} pratos · {cities}{" "}
              {cities === 1 ? "cidade" : "cidades"}
            </span>
            {likes && (
              <button
                type="button"
                onClick={likes.onToggle}
                aria-pressed={likes.liked}
                className={`flex items-center gap-1 cursor-pointer ${likes.liked ? "text-[#FF6B4A]" : "hover:text-white"}`}
              >
                <Heart
                  className={`w-4 h-4 text-[#FF6B4A] ${likes.liked ? "fill-[#FF6B4A]" : ""}`}
                />
                {likes.count}
              </button>
            )}
          </div>
          {actions && <div className="flex gap-2">{actions}</div>}
        </div>
      }
    >
      {dishes.length === 0 ? (
        <p className="py-10 text-center text-sm text-zinc-400">{emptyMessage}</p>
      ) : (
        <ol
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
          aria-label="Pratos da lista"
        >
          {dishes.map((dish, index) => (
            <motion.li
              key={dish.id}
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(index, 8) * 0.05, duration: 0.3 }}
            >
              <Link
                href={`/pratos/${dish.id}`}
                onClick={onClose}
                className="group block rounded-2xl overflow-hidden bg-black/30 border border-white/10 hover:border-[#FF6B4A]/60 transition-colors"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={getCategoryImage(dish.category, dish.id)}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 50vw, 240px"
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <span
                    className={`absolute top-2 left-2 w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold shadow-lg ${
                      MEDALS[index] ?? "bg-black/70 text-white border border-white/20"
                    }`}
                  >
                    {index + 1}
                  </span>
                  {dish.rating && (
                    <span className="absolute top-2 right-2 flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-black/75 border border-[#00E054]/40 text-sm font-extrabold text-white">
                      <Star className="w-3.5 h-3.5 fill-[#00E054] text-[#00E054]" />
                      {dish.rating.toFixed(1)}
                    </span>
                  )}
                  {dish.price !== undefined && (
                    <span className="absolute bottom-2 right-2 text-[11px] font-semibold text-zinc-200">
                      {formatEuro(dish.price)}
                    </span>
                  )}
                </div>
                <div className="p-3">
                  <p className="text-sm font-semibold text-white group-hover:text-[#FF6B4A] line-clamp-1">
                    {dish.name}
                  </p>
                  <p className="text-xs text-zinc-400 truncate">
                    {dish.restaurant} · {dish.city}
                  </p>
                </div>
              </Link>
            </motion.li>
          ))}
        </ol>
      )}
    </Modal>
  );
}
