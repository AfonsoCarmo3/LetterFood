import Link from "next/link";
import { DishCard } from "./DishCard";
import type { DishItem } from "@/types/homepage";

interface DishSectionProps {
  title: string;
  moreHref?: string;
  dishes: DishItem[];
}

export function DishSection({ title, moreHref = "#", dishes }: DishSectionProps) {
  return (
    <section className="w-full px-6 lg:px-14 py-8 lg:py-12">
      <div className="max-w-[1600px] mx-auto">
        {/* Section Header */}
        <div className="flex items-end justify-between pb-4 border-b border-white/20 mb-8">
          <h2 className="text-2xl sm:text-3xl lg:text-[36px] font-medium text-white tracking-normal">
            {title}
          </h2>
          <Link
            href={moreHref}
            className="text-base sm:text-lg lg:text-[20px] font-normal text-white/90 hover:text-white underline underline-offset-4 decoration-[#DAD9D9] transition-colors"
          >
            Mais
          </Link>
        </div>

        {/* 4-Column Responsive Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 justify-items-center">
          {dishes.map((dish) => (
            <DishCard key={dish.id} dish={dish} />
          ))}
        </div>
      </div>
    </section>
  );
}
