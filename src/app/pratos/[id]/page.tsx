"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Eye, Heart, Bookmark, Star, MapPin, Euro, Store, PenLine } from "lucide-react";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { DishPoster } from "@/components/ui/DishPoster";
import { DishReviewForm } from "@/components/features/dishes/DishReviewForm";
import type { DishReviewDraft } from "@/components/features/dishes/DishReviewForm";
import { ReviewCard } from "@/components/features/home/ReviewCard";
import { DishSection } from "@/components/features/home/DishSection";
import { AddToListMenu } from "@/components/features/lists/AddToListMenu";
import {
  getDishById,
  getRestaurantForDish,
  getSimilarDishes,
  ALL_REVIEWS,
} from "@/data/catalogData";
import { useToast } from "@/context/ToastContext";
import { useAuthGuard, signInHref } from "@/hooks/useAuthGuard";
import { useProfileIdentity } from "@/hooks/useProfileIdentity";
import { formatEuro } from "@/services/checkout/pricing";
import { useLetterFood } from "@/context/LetterFoodContext";

function DishDetailContent() {
  const params = useParams<{ id: string }>();
  const dish = getDishById(params.id);
  const {
    watchedIds,
    likedIds,
    watchlistIds,
    customReviews,
    toggleWatched,
    toggleLiked,
    toggleWatchlist,
    addDishReview,
  } = useLetterFood();
  const { showToast } = useToast();
  const { user, isReady } = useAuthGuard();
  const identity = useProfileIdentity();

  if (!dish) {
    return (
      <MotionProvider>
        <div className="min-h-screen flex flex-col bg-[#2F2E33] text-white">
          <Navbar />
          <main className="flex-1 flex flex-col items-center justify-center py-20 px-6">
            <h1 className="text-2xl font-semibold mb-4">Prato não encontrado</h1>
            <Link
              href="/pratos"
              className="px-5 py-2.5 rounded-full bg-[#FF6B4A] text-white text-sm font-medium"
            >
              Voltar aos Pratos
            </Link>
          </main>
          <Footer />
        </div>
      </MotionProvider>
    );
  }

  const isWatched = watchedIds.includes(dish.id);
  const isLiked = likedIds.includes(dish.id);
  const isWatchlisted = watchlistIds.includes(dish.id);

  const dishReviews = [
    ...(customReviews[dish.id] ?? []),
    ...ALL_REVIEWS.filter((r) =>
      r.dishName.toLowerCase().includes(dish.name.split(" ")[0].toLowerCase()),
    ),
  ];

  const handleAddReview = (draft: DishReviewDraft) => {
    addDishReview(dish.id, {
      id: `custom-${dish.id}-${dishReviews.length + 1}`,
      dishName: dish.name,
      restaurant: dish.restaurant,
      city: dish.city,
      category: dish.category,
      gradient: dish.gradient,
      ...draft,
      authorName: identity.name,
      authorInitials: identity.initials,
      authorIsPro: identity.isPro,
      likesCount: 0,
      layoutVariant: "image-left",
    });
    if (!isWatched) toggleWatched(dish.id);
    showToast("Review publicada.");
  };

  const restaurant = getRestaurantForDish(dish);
  const similarDishes = getSimilarDishes(dish);
  const toggleWithToast = (toggle: () => void, active: boolean, on: string, off: string) => {
    toggle();
    showToast(active ? off : on);
  };

  return (
    <MotionProvider>
      <div className="min-h-screen flex flex-col bg-[#2F2E33] text-white">
        <Navbar />
        <main className="flex-1 py-8 lg:py-12">
          <div className="app-container">
            <Link
              href="/pratos"
              className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white mb-6 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar ao catálogo
            </Link>

            {/* Dish Hero Detail */}
            <div className="flex flex-col md:flex-row gap-8 lg:gap-12 pb-10 border-b border-white/15">
              <div className="w-[220px] sm:w-[250px] flex-shrink-0 mx-auto md:mx-0">
                <DishPoster
                  dishId={dish.id}
                  name={dish.name}
                  restaurant={dish.restaurant}
                  city={dish.city}
                  category={dish.category}
                  gradient={dish.gradient}
                  rating={dish.rating}
                  showActionsOnHover={false}
                />
              </div>

              <div className="flex-1 flex flex-col justify-center">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#FF6B4A] mb-2">
                  {dish.category}
                </span>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight">
                  {dish.name}
                </h1>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-zinc-300 text-base sm:text-lg mt-3">
                  <span className="flex items-center gap-2">
                    <Store className="w-4 h-4 text-[#FF6B4A]" />
                    {restaurant ? (
                      <Link
                        href={`/restaurantes/${restaurant.id}`}
                        className="underline underline-offset-4 decoration-white/30 hover:text-white hover:decoration-[#FF6B4A]"
                      >
                        {dish.restaurant}
                      </Link>
                    ) : (
                      dish.restaurant
                    )}
                  </span>
                  <span className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#FF6B4A]" />
                    {dish.city}
                  </span>
                  {dish.price !== undefined && (
                    <span className="flex items-center gap-2">
                      <Euro className="w-4 h-4 text-[#FF6B4A]" />
                      {formatEuro(dish.price)}{" "}
                      <span className="text-sm text-zinc-500">preço médio</span>
                    </span>
                  )}
                </div>

                {dish.rating && (
                  <div className="flex items-center gap-2 mt-4">
                    <Star className="w-5 h-5 text-[#00E054] fill-[#00E054]" />
                    <span className="text-xl font-bold text-white">{dish.rating.toFixed(1)}</span>
                    <span className="text-sm text-zinc-400">/ 5.0 média da comunidade</span>
                  </div>
                )}

                {/* Interactive Actions */}
                <div className="flex flex-wrap gap-3 mt-7">
                  <button
                    type="button"
                    onClick={() =>
                      toggleWithToast(
                        () => toggleWatched(dish.id),
                        isWatched,
                        "Marcado como provado.",
                        "Removido dos provados.",
                      )
                    }
                    aria-pressed={isWatched}
                    className={`px-5 py-2.5 rounded-full text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                      isWatched
                        ? "bg-[#00E054] text-black"
                        : "bg-[#242328] text-white border border-white/15 hover:border-white/30"
                    }`}
                  >
                    <Eye className="w-4 h-4" />
                    {isWatched ? "Já Provei" : "Marcar como Provado"}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      toggleWithToast(
                        () => toggleLiked(dish.id),
                        isLiked,
                        "Adicionado aos favoritos.",
                        "Removido dos favoritos.",
                      )
                    }
                    aria-pressed={isLiked}
                    className={`px-5 py-2.5 rounded-full text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                      isLiked
                        ? "bg-[#FF6B4A] text-white"
                        : "bg-[#242328] text-white border border-white/15 hover:border-white/30"
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isLiked ? "fill-white" : ""}`} />
                    {isLiked ? "Nos favoritos" : "Adicionar aos favoritos"}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      toggleWithToast(
                        () => toggleWatchlist(dish.id),
                        isWatchlisted,
                        "Guardado em “Quero provar”.",
                        "Removido de “Quero provar”.",
                      )
                    }
                    aria-pressed={isWatchlisted}
                    className={`px-5 py-2.5 rounded-full text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                      isWatchlisted
                        ? "bg-[#40BCF4] text-black"
                        : "bg-[#242328] text-white border border-white/15 hover:border-white/30"
                    }`}
                  >
                    <Bookmark className={`w-4 h-4 ${isWatchlisted ? "fill-black" : ""}`} />
                    {isWatchlisted ? "Na Watchlist" : "Quero Provar"}
                  </button>

                  <AddToListMenu dishId={dish.id} dishName={dish.name} />
                </div>
              </div>
            </div>

            {isReady && user ? (
              <DishReviewForm
                dish={dish}
                isLiked={isLiked}
                onToggleLike={() => toggleLiked(dish.id)}
                onSubmit={handleAddReview}
              />
            ) : (
              isReady && (
                <div className="my-8 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl bg-[#242328] border border-white/10 p-6">
                  <p className="flex items-center gap-2 text-zinc-300">
                    <PenLine className="w-5 h-5 text-[#FF6B4A]" />
                    Provaste este prato? Inicia sessão para escrever uma review.
                  </p>
                  <Link
                    href={signInHref(`/pratos/${dish.id}`)}
                    className="px-5 py-2.5 rounded-full bg-[#FF6B4A] text-white text-sm font-semibold whitespace-nowrap"
                  >
                    Iniciar sessão
                  </Link>
                </div>
              )
            )}

            {/* Dish Reviews */}
            <section className="py-8">
              <h2 className="text-xl sm:text-2xl font-medium text-white mb-4">
                Reviews ({dishReviews.length})
              </h2>
              {dishReviews.length === 0 ? (
                <p className="text-zinc-400 text-sm">
                  Ainda não existem reviews para este prato. Sê o primeiro a avaliar!
                </p>
              ) : (
                <div className="space-y-6">
                  {dishReviews.map((review) => (
                    <ReviewCard key={review.id} review={review} />
                  ))}
                </div>
              )}
            </section>
          </div>

          {similarDishes.length > 0 && (
            <DishSection
              title="Pratos parecidos"
              moreHref={`/pratos?city=${encodeURIComponent(dish.city)}`}
              dishes={similarDishes}
            />
          )}
        </main>
        <Footer />
      </div>
    </MotionProvider>
  );
}

export default function DishDetailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#2F2E33]" />}>
      <DishDetailContent />
    </Suspense>
  );
}
