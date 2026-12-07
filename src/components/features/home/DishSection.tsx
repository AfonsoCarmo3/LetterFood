import Link from "next/link";
import { DishCard } from "./DishCard";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/motion/Reveal";
import type { DishItem } from "@/types/homepage";

interface DishSectionProps {
  title: string;
  /** Target of the "Mais" link; pass null to hide it (e.g. on a full list page). */
  moreHref?: string | null;
  dishes: DishItem[];
  showAuthorRating?: boolean;
  /** Profile pages: cards show the user's own rating, never a friend's. */
  personal?: boolean;
  emptyMessage?: string;
}

export function DishSection({
  title,
  moreHref = "#",
  dishes,
  showAuthorRating = true,
  personal = false,
  emptyMessage,
}: DishSectionProps) {
  return (
    <section className="w-full py-5 lg:py-7">
      <div className="app-container">
        {/* Section Header */}
        <Reveal>
          <div className="flex items-end justify-between pb-3 border-b border-white/15 mb-5">
            <h2 className="text-xl sm:text-2xl lg:text-[28px] font-medium text-white tracking-normal">
              {title}
            </h2>
            {moreHref && (
              <Link
                href={moreHref}
                className="text-sm sm:text-base font-normal text-white/90 hover:text-white underline underline-offset-4 decoration-[#DAD9D9] transition-colors"
              >
                Mais
              </Link>
            )}
          </div>
        </Reveal>

        {/* 5-Column Responsive Grid on Desktop */}
        {dishes.length > 0 ? (
          <StaggerGrid className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4 lg:gap-4.5">
            {dishes.map((dish) => (
              <StaggerItem key={dish.id}>
                <DishCard dish={dish} showAuthorRating={showAuthorRating} personal={personal} />
              </StaggerItem>
            ))}
          </StaggerGrid>
        ) : (
          emptyMessage && (
            <p role="status" className="py-8 text-sm text-zinc-400">
              {emptyMessage}
            </p>
          )
        )}
      </div>
    </section>
  );
}
