"use client";

import { useState } from "react";
import { Heart, RotateCcw, X } from "lucide-react";
import { StarRatingInput } from "@/components/ui/StarRating";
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
  /** Starts with the user's current rating of the dish. */
  initialRating?: number;
  onCancel?: () => void;
}

const SUGGESTED_TAGS = [
  "Para partilhar",
  "Picante",
  "Vale o preço",
  "Ocasião especial",
  "Vegetariano",
];

function getLocalDate(): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const inputClass =
  "mt-1.5 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white placeholder-zinc-500 transition-colors focus-visible:outline-none focus-visible:border-[#FF6B4A]/70";

/** Review form (rendered inside the review pop-up on the dish page). */
export function DishReviewForm({
  dish,
  isLiked,
  onToggleLike,
  onSubmit,
  initialRating = 0,
  onCancel,
}: DishReviewFormProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [rating, setRating] = useState(initialRating);
  const [reviewedAt, setReviewedAt] = useState(getLocalDate);
  const [wasRepeat, setWasRepeat] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);

  const addTag = (value = tagInput) => {
    const tag = value.trim().replace(/,$/, "");
    if (tag && !tags.some((existingTag) => existingTag.toLowerCase() === tag.toLowerCase())) {
      setTags((currentTags) => [...currentTags, tag]);
    }
    setTagInput("");
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (rating === 0) return;
    onSubmit({ title: title.trim(), content: content.trim(), rating, reviewedAt, wasRepeat, tags });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="rounded-2xl bg-black/25 border border-white/10 p-4 sm:p-5">
        <span className="mb-2 block text-sm font-medium text-zinc-300">
          Quantas estrelas dás a {dish.name}?
        </span>
        <StarRatingInput value={rating} onChange={setRating} />
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <label className="flex flex-col gap-1.5 text-sm font-medium text-zinc-300">
          Comi em
          <input
            type="date"
            required
            value={reviewedAt}
            max={getLocalDate()}
            onChange={(event) => setReviewedAt(event.target.value)}
            aria-label="Data em que comeste o prato"
            className="rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-white [color-scheme:dark] focus-visible:outline-none focus-visible:border-[#FF6B4A]/70"
          />
        </label>

        <div className="flex gap-2">
          <button
            type="button"
            role="checkbox"
            aria-checked={wasRepeat}
            aria-label="Já tinha provado este prato"
            onClick={() => setWasRepeat((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
              wasRepeat
                ? "border-[#40BCF4]/60 bg-[#40BCF4]/10 text-[#40BCF4]"
                : "border-white/10 text-zinc-300 hover:border-white/30"
            }`}
          >
            <RotateCcw className="h-4 w-4" /> Repetição
          </button>
          <button
            type="button"
            onClick={onToggleLike}
            aria-pressed={isLiked}
            aria-label="Gostei deste prato"
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
              isLiked
                ? "border-[#FF6B4A]/60 bg-[#FF6B4A]/10 text-[#FF6B4A]"
                : "border-white/10 text-zinc-300 hover:border-[#FF6B4A]/50 hover:text-[#FF6B4A]"
            }`}
          >
            <Heart className={`h-4 w-4 ${isLiked ? "fill-current" : ""}`} />
            Gostei
          </button>
        </div>
      </div>

      <label className="block text-sm font-medium text-zinc-300">
        Título da review
        <input
          type="text"
          required
          maxLength={100}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Resume a tua experiência..."
          className={inputClass}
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
          className={`${inputClass} resize-y leading-6`}
        />
      </label>
      <p className="-mt-3 text-right text-xs text-zinc-500" aria-hidden="true">
        {content.length}/1000
      </p>

      <div>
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
          onBlur={() => addTag()}
          placeholder="Escreve uma etiqueta e carrega Enter"
          className={inputClass}
        />
        <div className="mt-2 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FF6B4A]/15 border border-[#FF6B4A]/40 px-2.5 py-1 text-xs text-[#FF6B4A]"
            >
              {tag}
              <button
                type="button"
                onClick={() => setTags((currentTags) => currentTags.filter((item) => item !== tag))}
                aria-label={`Remover etiqueta ${tag}`}
                className="rounded-full hover:text-white cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
          {SUGGESTED_TAGS.filter((t) => !tags.includes(t)).map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => addTag(tag)}
              className="rounded-full border border-dashed border-white/15 px-2.5 py-1 text-xs text-zinc-400 hover:text-white hover:border-white/40 cursor-pointer"
            >
              + {tag}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-white/10 pt-5">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full bg-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/20 cursor-pointer"
          >
            Cancelar
          </button>
        )}
        <button
          type="submit"
          disabled={rating === 0}
          className="rounded-full bg-[#FF6B4A] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#ff8064] cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
        >
          Publicar review
        </button>
      </div>
    </form>
  );
}
