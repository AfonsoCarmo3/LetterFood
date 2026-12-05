import Image from "next/image";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="w-full bg-[#252525] text-white py-6 lg:py-8 border-t border-white/5">
      <div className="app-container flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Official Logo Section */}
        <Link href="/" className="inline-block group py-1" aria-label="LetterFood Início">
          <Image
            src="/brand/logo-letterfood.png"
            alt="LetterFood"
            width={190}
            height={35}
            className="h-7 sm:h-8 w-auto object-contain transition-opacity group-hover:opacity-90"
          />
        </Link>

        {/* Exact Copyright Notice with Bullet Separators */}
        <p className="font-[family-name:var(--font-lato)] text-xs sm:text-sm text-[#A6A6A6] tracking-wide text-center sm:text-right">
          &copy; LetterFood &middot; Universidade do Minho &middot; All rights reserved
        </p>
      </div>
    </footer>
  );
}
