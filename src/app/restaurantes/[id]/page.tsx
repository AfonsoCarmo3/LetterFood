"use client";

import { Suspense, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CalendarPlus, Check, Clock, MapPin, Star, UserPlus } from "lucide-react";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { DishSection } from "@/components/features/home/DishSection";
import { LatestReviewsSection } from "@/components/features/home/LatestReviewsSection";
import { ReservationModal } from "@/components/features/restaurants/ReservationModal";
import { OpeningBadge } from "@/components/features/restaurants/OpeningBadge";
import { getCategoryImage } from "@/data/categoryImages";
import {
  ALL_REVIEWS,
  getDishesByRestaurant,
  getRestaurantById,
  type RestaurantItem,
} from "@/data/catalogData";
import { useLetterFood } from "@/context/LetterFoodContext";
import { useToast } from "@/context/ToastContext";
import { useAuthGuard } from "@/hooks/useAuthGuard";

/** First word of the name, ignoring generic words ("Shari Bar" ~ "Shari Sushi Bar"). */
function sameRestaurant(a: string, b: string): boolean {
  const key = (name: string) => name.toLowerCase().split(" ")[0];
  return key(a) === key(b);
}

function RestaurantDetailContent() {
  const { id } = useParams<{ id: string }>();
  const restaurant = getRestaurantById(id);
  const { followingRestaurantIds, toggleFollowRestaurant } = useLetterFood();
  const [reserveTarget, setReserveTarget] = useState<RestaurantItem | null>(null);
  const { showToast } = useToast();
  const { requireAuth } = useAuthGuard();

  if (!restaurant) {
    return (
      <MotionProvider>
        <div className="min-h-screen flex flex-col bg-[#2F2E33] text-white">
          <Navbar />
          <main className="flex-1 flex flex-col items-center justify-center py-20 px-6">
            <h1 className="text-2xl font-semibold mb-4">Restaurante não encontrado</h1>
            <Link
              href="/restaurantes"
              className="px-5 py-2.5 rounded-full bg-[#FF6B4A] text-white text-sm font-medium"
            >
              Voltar aos Restaurantes
            </Link>
          </main>
          <Footer />
        </div>
      </MotionProvider>
    );
  }

  const isFollowing = followingRestaurantIds.includes(restaurant.id);
  const dishes = getDishesByRestaurant(restaurant.name);
  const reviews = ALL_REVIEWS.filter((r) => sameRestaurant(r.restaurant, restaurant.name));
  // OpenStreetMap embed centred on the restaurant, with a marker.
  const bbox = [
    restaurant.lng - 0.008,
    restaurant.lat - 0.005,
    restaurant.lng + 0.008,
    restaurant.lat + 0.005,
  ].join(",");
  const embedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${restaurant.lat},${restaurant.lng}`;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${restaurant.name}, ${restaurant.address}`,
  )}`;

  return (
    <MotionProvider>
      <div className="min-h-screen flex flex-col bg-[#2F2E33] text-white">
        <Navbar />
        <main className="flex-1 pb-16">
          {/* Cover */}
          <div className="relative h-[280px] lg:h-[360px] overflow-hidden">
            <Image
              src={getCategoryImage(restaurant.category, restaurant.id)}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2F2E33] via-black/40 to-black/30" />
            <div className="absolute inset-x-0 bottom-0">
              <div className="app-container pb-8">
                <Link
                  href="/restaurantes"
                  className="inline-flex items-center gap-2 text-sm text-zinc-300 hover:text-white mb-4"
                >
                  <ArrowLeft className="w-4 h-4" /> Restaurantes
                </Link>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#FF6B4A]">
                      {restaurant.specialty}
                    </p>
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mt-1">
                      {restaurant.name}
                    </h1>
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-zinc-300 mt-2">
                      <span className="flex items-center gap-1 font-semibold text-white">
                        <Star className="w-4 h-4 text-[#00E054] fill-[#00E054]" />
                        {restaurant.rating.toFixed(1)}
                      </span>
                      <span>{restaurant.priceRange}</span>
                      <span>{restaurant.city}</span>
                      <span>{restaurant.dishesCount} pratos</span>
                      <OpeningBadge schedule={restaurant.schedule} />
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        requireAuth("Inicia sessão para reservar mesa.") &&
                        setReserveTarget(restaurant)
                      }
                      className="px-5 py-2.5 rounded-full text-sm font-semibold flex items-center gap-2 bg-[#FF6B4A] text-white hover:opacity-90 cursor-pointer"
                    >
                      <CalendarPlus className="w-4 h-4" /> Reservar mesa
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!requireAuth("Inicia sessão para seguir restaurantes.")) return;
                        toggleFollowRestaurant(restaurant.id);
                        showToast(
                          isFollowing
                            ? `Deixaste de seguir ${restaurant.name}.`
                            : `A seguir ${restaurant.name}.`,
                        );
                      }}
                      aria-pressed={isFollowing}
                      className={`px-5 py-2.5 rounded-full text-sm font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
                        isFollowing
                          ? "bg-[#00E054] text-black"
                          : "bg-white/10 text-white hover:bg-white/20"
                      }`}
                    >
                      {isFollowing ? (
                        <>
                          <Check className="w-4 h-4" /> A seguir
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-4 h-4" /> Seguir
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Info */}
          <div className="app-container grid grid-cols-1 md:grid-cols-3 gap-5 mt-6">
            <div className="md:col-span-2 bg-[#242328] border border-white/10 rounded-2xl p-6">
              <h2 className="text-lg font-semibold mb-2">Sobre</h2>
              <p className="text-sm text-zinc-300 leading-relaxed">{restaurant.description}</p>
              <ul className="flex flex-wrap gap-1.5 mt-4" aria-label="Características">
                {restaurant.tags.map((tag) => (
                  <li
                    key={tag}
                    className="text-xs px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-zinc-300"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-[#242328] border border-white/10 rounded-2xl p-6 space-y-4 text-sm">
              <div>
                <h2 className="flex items-center gap-2 font-semibold mb-1">
                  <MapPin className="w-4 h-4 text-[#FF6B4A]" /> Morada
                </h2>
                <p className="text-zinc-300">{restaurant.address}</p>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-zinc-400 hover:text-white underline underline-offset-4"
                >
                  Abrir no mapa
                </a>
              </div>
              <div>
                <h2 className="flex items-center gap-2 font-semibold mb-1">
                  <Clock className="w-4 h-4 text-[#FF6B4A]" /> Horário
                </h2>
                <p className="text-zinc-300">{restaurant.hours}</p>
              </div>
            </div>
          </div>

          <div className="app-container mt-5">
            <iframe
              title={`Mapa: ${restaurant.name}`}
              src={embedUrl}
              loading="lazy"
              className="w-full h-[280px] rounded-2xl border border-white/10 bg-[#242328]"
            />
          </div>

          <div className="mt-4">
            <DishSection
              title="Pratos no LetterFood"
              moreHref={`/pratos?q=${encodeURIComponent(restaurant.name)}`}
              dishes={dishes}
              emptyMessage="Ainda não há pratos deste restaurante no catálogo."
            />
            {reviews.length > 0 && (
              <LatestReviewsSection title="Reviews" moreHref={null} reviews={reviews} />
            )}
          </div>
        </main>
        <ReservationModal restaurant={reserveTarget} onClose={() => setReserveTarget(null)} />
        <Footer />
      </div>
    </MotionProvider>
  );
}

/** useParams() must run inside Suspense when Cache Components are enabled. */
export default function RestaurantDetailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#2F2E33]" />}>
      <RestaurantDetailContent />
    </Suspense>
  );
}
