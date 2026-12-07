"use client";

import { Suspense, useState } from "react";
import type { ReactNode } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  Bookmark,
  Eye,
  Euro,
  Heart,
  MapPin,
  MessageSquareText,
  PenLine,
  RotateCcw,
  Star,
  Store,
} from "lucide-react";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { DishPoster } from "@/components/ui/DishPoster";
import { Modal } from "@/components/ui/Modal";
import { StarDisplay, StarRatingInput, RATING_LABELS } from "@/components/ui/StarRating";
import { TiltCard } from "@/components/motion/TiltCard";
import { DishReviewForm } from "@/components/features/dishes/DishReviewForm";
import type { DishReviewDraft } from "@/components/features/dishes/DishReviewForm";
import { DishReviewItem } from "@/components/features/dishes/DishReviewItem";
import { DishSection } from "@/components/features/home/DishSection";
import { AddToListMenu } from "@/components/features/lists/AddToListMenu";
import { OpeningBadge } from "@/components/features/restaurants/OpeningBadge";
import {
  getDishById,
  getRestaurantForDish,
  getReviewsForDish,
  getSimilarDishes,
} from "@/data/catalogData";
import { CATEGORY_LABELS } from "@/data/categoryImages";
import { getDishImage } from "@/data/dishImages";
import { getFriendByName } from "@/data/friends";
import { useToast } from "@/context/ToastContext";
import { useAuthGuard, signInHref } from "@/hooks/useAuthGuard";
import { useProfileIdentity } from "@/hooks/useProfileIdentity";
import { formatEuro } from "@/services/checkout/pricing";
import { useLetterFood } from "@/context/LetterFoodContext";
import type { ReviewItem } from "@/types/homepage";
import { communityRating, type CommunityRating } from "@/lib/ratings";

/** Unique id for a review written in the app (called from event handlers only). */
function newReviewId(dishId: string): string {
  return `custom-${dishId}-${Date.now().toString(36)}`;
}

interface ActionButtonProps {
  active: boolean;
  onClick: () => void;
  icon: ReactNode;
  label: string;
  activeLabel: string;
  activeClass: string;
}

/** Toggle button with a springy icon pop when it switches on. */
function ActionButton({
  active,
  onClick,
  icon,
  label,
  activeLabel,
  activeClass,
}: ActionButtonProps) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      whileTap={reduceMotion ? undefined : { scale: 0.93 }}
      className={`px-5 py-2.5 rounded-full text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer border ${
        active
          ? `${activeClass} border-transparent`
          : "bg-white/5 text-white border-white/15 hover:border-white/35 hover:bg-white/10"
      }`}
    >
      <motion.span
        key={active ? "on" : "off"}
        initial={reduceMotion || !active ? false : { scale: 0.4, rotate: -25 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 520, damping: 14 }}
        className="flex"
      >
        {icon}
      </motion.span>
      {active ? activeLabel : label}
    </motion.button>
  );
}

function RatingSummary({ rating }: { rating: CommunityRating }) {
  const { votes, total, average, userBucket } = rating;
  return (
    <div className="rounded-3xl bg-black/35 backdrop-blur-md border border-white/10 p-5 sm:p-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
        Média da comunidade
      </p>
      <div className="flex items-end gap-3 mt-2">
        <motion.span
          key={average?.toFixed(2)}
          initial={{ opacity: 0.4, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-6xl font-extrabold text-white leading-none tabular-nums"
        >
          {average !== null ? average.toFixed(1) : "–"}
        </motion.span>
        <div className="pb-1">
          <StarDisplay value={average !== null ? Math.round(average * 2) / 2 : 0} size="md" />
          <p className="text-xs text-zinc-400 mt-1">
            {total} {total === 1 ? "avaliação" : "avaliações"}
          </p>
        </div>
      </div>
      <ul className="mt-5 space-y-1.5" aria-label="Distribuição das avaliações">
        {[5, 4, 3, 2, 1].map((star, i) => {
          const count = votes[star - 1];
          const share = total ? (count / total) * 100 : 0;
          const mine = userBucket === star;
          return (
            <li
              key={star}
              className="grid grid-cols-[28px_1fr_64px] items-center gap-2 text-xs"
              aria-label={`${star} estrelas: ${count} votos (${Math.round(share)}%)${mine ? ", inclui o teu" : ""}`}
            >
              <span className="flex items-center gap-0.5 text-zinc-300">
                {star}
                <Star className="w-3 h-3 fill-[#00E054] text-[#00E054]" />
              </span>
              <span className="h-2 rounded-full bg-white/5 overflow-hidden">
                <motion.span
                  initial={{ width: 0 }}
                  animate={{ width: `${share}%` }}
                  transition={{ duration: 0.7, delay: 0.1 + i * 0.06, ease: "easeOut" }}
                  className={`block h-full rounded-full bg-gradient-to-r ${
                    mine ? "from-[#FF6B4A] to-[#FFB199]" : "from-[#00E054] to-[#7CF5A8]"
                  }`}
                />
              </span>
              <span className="text-right text-zinc-400 tabular-nums">
                {count} <span className="text-zinc-600">· {Math.round(share)}%</span>
              </span>
            </li>
          );
        })}
      </ul>
      {userBucket !== null && (
        <p className="mt-3 text-[11px] text-zinc-500 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#FF6B4A]" /> Inclui a tua nota
        </p>
      )}
    </div>
  );
}

function DishDetailContent() {
  const params = useParams<{ id: string }>();
  const dish = getDishById(params.id);
  const {
    watchedIds,
    likedIds,
    watchlistIds,
    wantToEatAgainIds,
    followingUserIds,
    customReviews,
    ratings,
    toggleWatched,
    toggleLiked,
    toggleWatchlist,
    toggleWantToEatAgain,
    rateDish,
    addDishReview,
    deleteDishReview,
  } = useLetterFood();
  const { showToast } = useToast();
  const { user, isReady, requireAuth } = useAuthGuard();
  const identity = useProfileIdentity();
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<"all" | "friends">("all");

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

  const signedIn = isReady && !!user;
  const isWatched = signedIn && watchedIds.includes(dish.id);
  const isLiked = signedIn && likedIds.includes(dish.id);
  const isWatchlisted = signedIn && watchlistIds.includes(dish.id);
  const wantsAgain = signedIn && wantToEatAgainIds.includes(dish.id);
  const myRating = signedIn ? (ratings[dish.id] ?? 0) : 0;
  const myReviews = signedIn ? (customReviews[dish.id] ?? []) : [];
  const communityReviews = getReviewsForDish(dish.id);
  const friendReviews = communityReviews.filter((r) => {
    const friend = getFriendByName(r.authorName);
    return friend && followingUserIds.includes(friend.id);
  });
  const shownReviews: ReviewItem[] = reviewFilter === "friends" ? friendReviews : communityReviews;
  const community = communityRating(dish, myRating);
  const restaurant = getRestaurantForDish(dish);
  const similarDishes = getSimilarDishes(dish);
  const image = getDishImage(dish);

  /** Personal actions need a session; visitors are sent to /entrar and come back. */
  const guarded = (reason: string, action: () => void) => () => {
    if (requireAuth(reason)) action();
  };

  const handleAddReview = (draft: DishReviewDraft) => {
    addDishReview(dish.id, {
      id: newReviewId(dish.id),
      dishId: dish.id,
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
    setReviewOpen(false);
    showToast("Review publicada e guardada no teu perfil.");
  };

  return (
    <MotionProvider>
      <div className="min-h-screen flex flex-col bg-[#2F2E33] text-white">
        <Navbar />
        <main className="flex-1 pb-12">
          {/* Cinematic hero with the dish photo blurred behind */}
          <section className="relative overflow-hidden border-b border-white/10">
            <Image
              src={image}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover scale-110 blur-2xl opacity-45"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#2F2E33]/40 via-[#2F2E33]/75 to-[#2F2E33]" />

            <div className="relative app-container py-8 lg:py-12">
              <Link
                href="/pratos"
                className="inline-flex items-center gap-2 text-sm text-zinc-300 hover:text-white mb-6 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Voltar ao catálogo
              </Link>

              <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] xl:grid-cols-[260px_1fr_320px] gap-8 lg:gap-12 items-center">
                <motion.div
                  initial={{ opacity: 0, y: 24, rotate: -2 }}
                  animate={{ opacity: 1, y: 0, rotate: 0 }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className="w-[220px] sm:w-[240px] lg:w-[260px] mx-auto md:mx-0 group"
                >
                  <TiltCard>
                    <DishPoster
                      dishId={dish.id}
                      name={dish.name}
                      restaurant={dish.restaurant}
                      city={dish.city}
                      category={dish.category}
                      gradient={dish.gradient}
                      rating={community.average ?? undefined}
                      showActionsOnHover={false}
                      className="shadow-[0_30px_60px_rgba(0,0,0,0.55)]"
                    />
                  </TiltCard>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="min-w-0"
                >
                  <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.18em] px-2.5 py-1 rounded-full bg-[#FF6B4A]/15 border border-[#FF6B4A]/40 text-[#FF6B4A]">
                    {CATEGORY_LABELS[dish.category]}
                  </span>
                  <h1 className="text-3xl sm:text-4xl lg:text-6xl font-bold text-white tracking-tight mt-3">
                    {dish.name}
                  </h1>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-zinc-300 text-base sm:text-lg mt-4">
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
                    {restaurant && <OpeningBadge schedule={restaurant.schedule} />}
                  </div>

                  {/* Interactive actions (need a session) */}
                  <div className="flex flex-wrap gap-2.5 mt-7">
                    <ActionButton
                      active={isWatched}
                      onClick={guarded("Inicia sessão para marcar pratos como provados.", () => {
                        toggleWatched(dish.id);
                        showToast(
                          isWatched ? "Removido dos provados." : "Marcado como provado. 🎉",
                        );
                      })}
                      icon={<Eye className="w-4 h-4" />}
                      label="Marcar como provado"
                      activeLabel="Provado"
                      activeClass="bg-[#00E054] text-black"
                    />
                    {isWatched ? (
                      <ActionButton
                        active={wantsAgain}
                        onClick={guarded("Inicia sessão para continuar.", () => {
                          toggleWantToEatAgain(dish.id);
                          showToast(
                            wantsAgain
                              ? "Removido de “Quero voltar a comer”."
                              : "Guardado em “Quero voltar a comer”.",
                          );
                        })}
                        icon={<RotateCcw className="w-4 h-4" />}
                        label="Quero voltar a comer"
                        activeLabel="Quero repetir"
                        activeClass="bg-[#FF6B4A] text-white"
                      />
                    ) : (
                      <ActionButton
                        active={isWatchlisted}
                        onClick={guarded("Inicia sessão para guardar pratos.", () => {
                          toggleWatchlist(dish.id);
                          showToast(
                            isWatchlisted
                              ? "Removido de “Quero provar”."
                              : "Guardado em “Quero provar”.",
                          );
                        })}
                        icon={
                          <Bookmark className={`w-4 h-4 ${isWatchlisted ? "fill-black" : ""}`} />
                        }
                        label="Quero provar"
                        activeLabel="Na lista para provar"
                        activeClass="bg-[#40BCF4] text-black"
                      />
                    )}
                    <ActionButton
                      active={isLiked}
                      onClick={guarded("Inicia sessão para guardar favoritos.", () => {
                        toggleLiked(dish.id);
                        showToast(
                          isLiked ? "Removido dos favoritos." : "Adicionado aos favoritos.",
                        );
                      })}
                      icon={<Heart className={`w-4 h-4 ${isLiked ? "fill-white" : ""}`} />}
                      label="Favorito"
                      activeLabel="Nos favoritos"
                      activeClass="bg-[#FF6B4A] text-white"
                    />
                    <AddToListMenu dishId={dish.id} dishName={dish.name} />
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="md:col-span-2 xl:col-span-1"
                >
                  <RatingSummary rating={community} />
                </motion.div>
              </div>
            </div>
          </section>

          <div className="app-container">
            {/* A tua experiência */}
            <section className="py-10 border-b border-white/10" aria-labelledby="experience-title">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FF6B4A] mb-1">
                A tua experiência
              </p>
              <h2 id="experience-title" className="text-2xl font-semibold text-white mb-6">
                {signedIn
                  ? `O que achaste, ${identity.name.split(" ")[0]}?`
                  : "Já provaste este prato?"}
              </h2>

              {!isReady ? null : !signedIn ? (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-[#FF6B4A]/15 to-transparent border border-[#FF6B4A]/30 p-6">
                  <p className="flex items-center gap-3 text-zinc-200">
                    <PenLine className="w-5 h-5 text-[#FF6B4A]" />
                    Provaste este prato? Inicia sessão para escrever uma review e guardar a tua
                    nota.
                  </p>
                  <Link
                    href={signInHref(`/pratos/${dish.id}`)}
                    className="px-5 py-2.5 rounded-full bg-[#FF6B4A] text-white text-sm font-semibold whitespace-nowrap"
                  >
                    Iniciar sessão
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,380px)_1fr] gap-5">
                  <div className="rounded-3xl bg-[#242328] border border-white/10 p-6 flex flex-col">
                    <p className="text-sm font-medium text-zinc-300 mb-3">A tua nota</p>
                    <StarRatingInput
                      value={myRating}
                      label="A tua nota"
                      onChange={(value) => {
                        rateDish(dish.id, value);
                        showToast(
                          value
                            ? `Deste ${value.toFixed(1)} estrelas · ${RATING_LABELS[value]}`
                            : "Nota removida.",
                        );
                      }}
                    />
                    <p className="text-xs text-zinc-500 mt-3">
                      {isWatched
                        ? "Este prato está marcado como provado no teu perfil."
                        : "Ao dares uma nota, o prato fica marcado como provado."}
                    </p>
                    <button
                      type="button"
                      onClick={() => setReviewOpen(true)}
                      className="mt-auto pt-6 self-start"
                    >
                      <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FF6B4A] text-white text-sm font-semibold hover:opacity-90 cursor-pointer">
                        <PenLine className="w-4 h-4" />
                        {myReviews.length ? "Escrever outra review" : "Escrever review"}
                      </span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    <AnimatePresence initial={false}>
                      {myReviews.length === 0 ? (
                        <motion.div
                          key="empty"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="h-full min-h-[180px] rounded-3xl border border-dashed border-white/15 flex flex-col items-center justify-center text-center p-6"
                        >
                          <MessageSquareText className="w-8 h-8 text-zinc-500 mb-2" />
                          <p className="text-sm text-zinc-400 max-w-sm">
                            Ainda não escreveste uma review deste prato. Conta à comunidade como
                            foi!
                          </p>
                        </motion.div>
                      ) : (
                        myReviews.map((review) => (
                          <motion.div
                            key={review.id}
                            layout
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.97 }}
                          >
                            <DishReviewItem
                              review={review}
                              isOwn
                              onDelete={() => {
                                if (!window.confirm("Apagar esta review?")) return;
                                deleteDishReview(dish.id, review.id);
                                showToast("Review apagada.");
                              }}
                            />
                          </motion.div>
                        ))
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              )}
            </section>

            {/* Community and friends' reviews */}
            <section className="py-10" aria-labelledby="reviews-title">
              <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
                <h2 id="reviews-title" className="text-2xl font-semibold text-white">
                  Reviews ({communityReviews.length})
                </h2>
                <div
                  role="tablist"
                  aria-label="Filtrar reviews"
                  className="inline-flex p-1 rounded-full bg-black/40 border border-white/10"
                >
                  {(
                    [
                      ["all", "Todas"],
                      ["friends", `De amigos (${friendReviews.length})`],
                    ] as const
                  ).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      role="tab"
                      aria-selected={reviewFilter === value}
                      onClick={() => setReviewFilter(value)}
                      className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer ${
                        reviewFilter === value
                          ? "bg-[#FF6B4A] text-white"
                          : "text-zinc-300 hover:text-white"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {shownReviews.length === 0 ? (
                <p className="text-zinc-400 text-sm rounded-2xl border border-dashed border-white/15 p-8 text-center">
                  {reviewFilter === "friends"
                    ? "Nenhum amigo que segues avaliou este prato ainda."
                    : "Ainda não existem reviews para este prato. Sê o primeiro a avaliar!"}
                </p>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {shownReviews.map((review) => (
                    <DishReviewItem key={review.id} review={review} />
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

        <Modal
          open={reviewOpen}
          onClose={() => setReviewOpen(false)}
          size="lg"
          eyebrow="A tua experiência"
          title={`Review · ${dish.name}`}
          description={`${dish.restaurant} · ${dish.city}`}
        >
          <DishReviewForm
            dish={dish}
            isLiked={isLiked}
            initialRating={myRating}
            onToggleLike={() => toggleLiked(dish.id)}
            onSubmit={handleAddReview}
            onCancel={() => setReviewOpen(false)}
          />
        </Modal>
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
