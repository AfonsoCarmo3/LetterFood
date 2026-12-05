"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Eye, Heart, Bookmark, Star, MapPin } from "lucide-react";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { DishPoster } from "@/components/ui/DishPoster";
import { DishReviewForm } from "@/components/features/dishes/DishReviewForm";
import type { DishReviewDraft } from "@/components/features/dishes/DishReviewForm";
import { ReviewCard } from "@/components/features/home/ReviewCard";
import { getDishById, ALL_REVIEWS } from "@/data/catalogData";
import { useLetterFood } from "@/context/LetterFoodContext";

function DishDetailContent() {
  const params = useParams<{ id: string }>();
  const dish = getDishById(params.id);
  const {
    watchedIds,
    likedIds,
    watchlistIds,
    customReviews,
    profileName,
    toggleWatched,
    toggleLiked,
    toggleWatchlist,
    addDishReview,
  } = useLetterFood();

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
      authorName: profileName,
      authorInitials: profileName.slice(0, 2).toUpperCase(),
      likesCount: 0,
      layoutVariant: "image-left",
    });
    if (!isWatched) toggleWatched(dish.id);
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
                  accentColor={dish.accentColor}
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
                <p className="flex items-center gap-2 text-zinc-300 text-base sm:text-lg mt-3">
                  <MapPin className="w-4 h-4 text-[#FF6B4A]" />
                  {dish.restaurant} &middot; {dish.city}
                </p>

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
                    onClick={() => toggleWatched(dish.id)}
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
                    onClick={() => toggleLiked(dish.id)}
                    aria-pressed={isLiked}
                    className={`px-5 py-2.5 rounded-full text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                      isLiked
                        ? "bg-[#FF6B4A] text-white"
                        : "bg-[#242328] text-white border border-white/15 hover:border-white/30"
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isLiked ? "fill-white" : ""}`} />
                    {isLiked ? "Gostei" : "Gostar"}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleWatchlist(dish.id)}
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
                </div>
              </div>
            </div>

            <DishReviewForm
              dish={dish}
              isLiked={isLiked}
              onToggleLike={() => toggleLiked(dish.id)}
              onSubmit={handleAddReview}
            />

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
