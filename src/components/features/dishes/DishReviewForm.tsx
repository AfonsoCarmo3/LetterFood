"use client";

import { useState } from "react";
import { Heart, Star, X } from "lucide-react";
import { DishPoster } from "@/components/ui/DishPoster";
import type { DishItem } from "@/types/homepage";

export interface DishReviewDraft {
  title: string;
  content: string;
  rating: number;
  reviewedAt: string;
  wasRepeat: boolean;
  tags: string[];
}

interface DishReviewFormProps {
  dish: DishItem;
  isLiked: boolean;
  onToggleLike: () => void;
  onSubmit: (draft: DishReviewDraft) => void;
}

function getLocalDate(): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function DishReviewForm({ dish, isLiked, onToggleLike, onSubmit }: DishReviewFormProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [rating, setRating] = useState(0);
  const [activeStar, setActiveStar] = useState<number | null>(null);
  const [reviewedAt, setReviewedAt] = useState(getLocalDate);
  const [wasRepeat, setWasRepeat] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);

  const addTag = () => {
    const tag = tagInput.trim().replace(/,$/, "");
    if (tag && !tags.some((existingTag) => existingTag.toLowerCase() === tag.toLowerCase())) {
      setTags((currentTags) => [...currentTags, tag]);
    }
    setTagInput("");
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (rating === 0) return;
    onSubmit({ title: title.trim(), content: content.trim(), rating, reviewedAt, wasRepeat, tags });
    setTitle("");
    setContent("");
    setRating(0);
    setActiveStar(null);
    setReviewedAt(getLocalDate());
    setWasRepeat(false);
    setTagInput("");
    setTags([]);
  };

  return (
    <section className="py-8 sm:py-10 border-b border-white/15">
      <div className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#FF6B4A] mb-1">
          A tua experiência
        </p>
        <h2 className="text-xl sm:text-2xl font-semibold text-white">Escrever uma review</h2>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid overflow-hidden rounded-3xl border border-white/10 bg-[#242328] shadow-xl md:grid-cols-[190px_minmax(0,1fr)]"
      >
        <div className="hidden bg-black/15 p-5 md:block">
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
            className="rounded-2xl"
          />
        </div>

        <div className="min-w-0 p-5 sm:p-7">
          <div className="mb-5">
            <h3 className="text-lg sm:text-xl font-semibold text-white">{dish.name}</h3>
            <p className="mt-1 text-sm text-zinc-400">
              {dish.restaurant} <span aria-hidden="true">&middot;</span> {dish.city}
            </p>
          </div>

          <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <label className="flex flex-col gap-1.5 text-sm font-medium text-zinc-300">
              Comi em
              <input
                type="date"
                required
                value={reviewedAt}
                onChange={(event) => setReviewedAt(event.target.value)}
                aria-label="Data em que comeste o prato"
                className="rounded-lg border border-white/10 bg-black/25 px-3 py-2 text-sm text-white accent-[#FF6B4A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
              />
            </label>

            <label className="flex items-center gap-2 text-sm text-zinc-300">
              <input
                type="checkbox"
                checked={wasRepeat}
                onChange={(event) => setWasRepeat(event.target.checked)}
                className="h-4 w-4 rounded accent-[#FF6B4A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
              />
              Já tinha provado este prato
            </label>
          </div>

          <label className="mb-4 block text-sm font-medium text-zinc-300">
            Título da review
            <input
              type="text"
              required
              maxLength={100}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Resume a tua experiência..."
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-black/25 px-4 py-3 text-sm text-white placeholder-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
            />
          </label>

          <label className="block text-sm font-medium text-zinc-300">
            A tua review
            <textarea
              required
              rows={4}
              maxLength={1000}
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="O que achaste do sabor, da apresentação e da experiência?"
              className="mt-1.5 w-full resize-y rounded-xl border border-white/10 bg-black/25 px-4 py-3 text-sm leading-6 text-white placeholder-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
            />
          </label>

          <div className="mt-4">
            <label className="block text-sm font-medium text-zinc-300" htmlFor="review-tags">
              Etiquetas <span className="font-normal text-zinc-500">(opcional)</span>
            </label>
            <input
              id="review-tags"
              type="text"
              value={tagInput}
              onChange={(event) => setTagInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === ",") {
                  event.preventDefault();
                  addTag();
                }
              }}
              onBlur={addTag}
              placeholder="Escreve uma etiqueta e carrega Enter"
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/25 px-3 py-2.5 text-sm text-white placeholder-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
            />
            {tags.length > 0 && (
              <ul aria-label="Etiquetas adicionadas" className="mt-2 flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <li
                    key={tag}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-xs text-zinc-200"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() =>
                        setTags((currentTags) => currentTags.filter((item) => item !== tag))
                      }
                      aria-label={`Remover etiqueta ${tag}`}
                      className="rounded-full text-zinc-400 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-6 flex flex-col gap-5 border-t border-white/10 pt-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="mb-2 block text-sm font-medium text-zinc-300">Classificação</span>
              <div
                role="group"
                aria-label={`Classificação: ${rating} de 5 estrelas`}
                className="flex items-center gap-1"
              >
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => {
                      if (activeStar !== value) {
                        setRating(value);
                        setActiveStar(value);
                      } else if (rating === value) {
                        setRating(value - 0.5);
                      } else if (rating === value - 0.5) {
                        setRating(value - 1);
                      } else {
                        setRating(value);
                      }
                    }}
                    aria-label={`Classificar com ${value} ${value === 1 ? "estrela" : "estrelas"}`}
                    aria-pressed={rating >= value - 0.5}
                    className="rounded-sm transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E054]"
                  >
                    <span className="relative block h-7 w-7">
                      <Star className="absolute inset-0 h-7 w-7 fill-transparent text-zinc-600" />
                      <span
                        className="absolute inset-y-0 left-0 overflow-hidden"
                        style={{
                          width: `${Math.min(Math.max(rating - value + 1, 0), 1) * 100}%`,
                        }}
                      >
                        <Star className="h-7 w-7 fill-[#00E054] text-[#00E054]" />
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <button
                type="button"
                onClick={onToggleLike}
                aria-pressed={isLiked}
                aria-label="Gostei deste prato"
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] ${
                  isLiked
                    ? "border-[#FF6B4A]/50 bg-[#FF6B4A]/10 text-[#FF6B4A]"
                    : "border-white/10 text-zinc-300 hover:border-[#FF6B4A]/50 hover:text-[#FF6B4A]"
                }`}
              >
                <Heart className={`h-4 w-4 ${isLiked ? "fill-current" : ""}`} />
                Gostei
              </button>

              <button
                type="submit"
                disabled={rating === 0}
                className="rounded-full bg-[#FF6B4A] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#ff8064] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#242328] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Publicar review
              </button>
            </div>
          </div>
        </div>
      </form>
    </section>
  );
}
