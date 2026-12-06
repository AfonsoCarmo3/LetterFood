"use client";

import Image from "next/image";
import Link from "next/link";
import { CalendarPlus, Check, Clock, MapPin, Star, UserPlus } from "lucide-react";
import { TiltCard } from "@/components/motion/TiltCard";
import { getCategoryImage } from "@/data/categoryImages";
import type { RestaurantItem } from "@/data/catalogData";
import { OpeningBadge } from "./OpeningBadge";

interface RestaurantCardProps {
  restaurant: RestaurantItem;
  isFollowing: boolean;
  onToggleFollow: () => void;
  onReserve: () => void;
}

export function RestaurantCard({
  restaurant,
  isFollowing,
  onToggleFollow,
  onReserve,
}: RestaurantCardProps) {
  return (
    <article className="group rounded-2xl bg-[#242328] border border-white/10 hover:border-white/25 overflow-hidden flex flex-col h-full transition-colors shadow-lg">
      <Link href={`/restaurantes/${restaurant.id}`} className="block" aria-label={restaurant.name}>
        <TiltCard>
          <div className="relative h-44 overflow-hidden">
            <Image
              src={getCategoryImage(restaurant.category, restaurant.id)}
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#242328] via-black/20 to-transparent" />
            <div className="absolute top-3 left-3 right-3 flex justify-between">
              <span className="flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-md bg-black/60 backdrop-blur-sm text-white">
                <Star className="w-3.5 h-3.5 text-[#00E054] fill-[#00E054]" />
                {restaurant.rating.toFixed(1)}
              </span>
              <span className="flex items-center gap-1.5">
                <OpeningBadge schedule={restaurant.schedule} />
                <span className="text-xs font-semibold px-2 py-1 rounded-md bg-black/60 backdrop-blur-sm text-zinc-200">
                  {restaurant.priceRange}
                </span>
              </span>
            </div>
            <div className="absolute bottom-3 left-4 right-4">
              <h2 className="text-xl font-semibold text-white group-hover:text-[#FF6B4A] transition-colors">
                {restaurant.name}
              </h2>
              <p className="text-xs text-zinc-300">{restaurant.specialty}</p>
            </div>
          </div>
        </TiltCard>
      </Link>

      <div className="p-5 flex flex-col flex-1">
        <p className="text-sm text-zinc-400 line-clamp-2">{restaurant.description}</p>
        <div className="mt-3 space-y-1.5 text-xs text-zinc-400">
          <p className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#FF6B4A] flex-shrink-0" />
            {restaurant.address}
          </p>
          <p className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#FF6B4A] flex-shrink-0" />
            {restaurant.hours}
          </p>
        </div>
        <ul className="flex flex-wrap gap-1.5 mt-3 mb-4" aria-label="Características">
          {restaurant.tags.map((tag) => (
            <li
              key={tag}
              className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-zinc-300"
            >
              {tag}
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-between pt-4 mt-auto border-t border-white/10">
          <span className="text-xs text-zinc-400">{restaurant.dishesCount} pratos</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onReserve}
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 bg-[#FF6B4A] text-white hover:opacity-90 transition-opacity cursor-pointer"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              Reservar
            </button>
            <button
              type="button"
              onClick={onToggleFollow}
              aria-pressed={isFollowing}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                isFollowing ? "bg-[#00E054] text-black" : "bg-white/10 text-white hover:bg-white/20"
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
      </div>
    </article>
  );
}
