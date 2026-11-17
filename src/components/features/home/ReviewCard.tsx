import Image from "next/image";
import { Star } from "lucide-react";
import type { ReviewItem } from "@/types/homepage";

interface ReviewCardProps {
  review: ReviewItem;
}

export function ReviewCard({ review }: ReviewCardProps) {
  const isImageRight = review.layoutVariant === "image-right";

  return (
    <article
      className={`w-full flex flex-col ${
        isImageRight ? "lg:flex-row-reverse" : "lg:flex-row"
      } items-start lg:items-center gap-6 lg:gap-12 py-6`}
    >
      {/* Dish Thumbnail */}
      <div className="relative w-full sm:w-[218px] h-[260px] sm:h-[290px] rounded-[20px] overflow-hidden flex-shrink-0 bg-zinc-800 shadow-xl border border-white/5">
        <Image
          src={review.imageSrc}
          alt={review.imageAlt}
          fill
          className="object-cover object-center"
          sizes="218px"
        />
      </div>

      {/* Text Content */}
      <div
        className={`flex-1 flex flex-col ${
          isImageRight ? "lg:items-end lg:text-right" : "lg:items-start lg:text-left"
        }`}
      >
        {/* Review Title */}
        <h3 className="text-xl sm:text-2xl lg:text-[34px] lg:leading-[46px] font-medium text-white mb-2">
          {review.title}
        </h3>

        {/* Rating Stars */}
        <div
          className={`flex items-center gap-1.5 mb-4 ${
            isImageRight ? "lg:justify-end" : "lg:justify-start"
          }`}
          aria-label={`Classificação: ${review.rating} de 5 estrelas`}
        >
          {[1, 2, 3, 4, 5].map((starIndex) => (
            <Star
              key={starIndex}
              className={`w-4 h-4 lg:w-5 lg:h-5 ${
                starIndex <= review.rating
                  ? "text-zinc-200 fill-zinc-200"
                  : "text-zinc-600 fill-zinc-600/30"
              }`}
            />
          ))}
        </div>

        {/* Detailed Review Text */}
        <p className="text-sm sm:text-base lg:text-[19px] lg:leading-[30px] font-normal text-white/95 max-w-[1250px]">
          {review.content}
        </p>
      </div>
    </article>
  );
}
