import Image from "next/image";
import Link from "next/link";
import { Globe, Link as LinkIcon } from "lucide-react";

export function Footer() {
  return (
    <footer className="w-full bg-[#252525] text-white pt-12 lg:pt-16 pb-8 px-6 lg:px-14 border-t border-white/5">
      <div className="max-w-[1820px] mx-auto flex flex-col justify-between min-h-[220px] lg:min-h-[250px]">
        {/* Official Logo Section */}
        <div className="flex items-center">
          <Link href="/" className="inline-block group py-2" aria-label="LetterFood Início">
            <Image
              src="/brand/logo-letterfood.png"
              alt="LetterFood"
              width={260}
              height={47}
              className="h-10 lg:h-12 w-auto object-contain transition-opacity group-hover:opacity-90"
            />
          </Link>
        </div>

        {/* Bottom Bar: Social Icons on Left, Copyright on Right */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-10 border-t border-white/5">
          {/* Social Icons */}
          <div className="flex items-center gap-3">
            <a
              href="https://epicjunior.pt"
              target="_blank"
              rel="noreferrer noopener"
              aria-label="Website EPIC Júnior"
              className="w-9 h-9 rounded-lg border border-[#676767] flex items-center justify-center text-white/80 hover:text-white hover:border-white transition-colors bg-[#252525]"
            >
              <Globe className="w-4 h-4" />
            </a>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noreferrer noopener"
              aria-label="Canal YouTube LetterFood"
              className="w-9 h-9 rounded-lg border border-[#676767] flex items-center justify-center text-white/80 hover:text-white hover:border-white transition-colors bg-[#252525]"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
              </svg>
            </a>
            <a
              href="https://uminho.pt"
              target="_blank"
              rel="noreferrer noopener"
              aria-label="Universidade do Minho"
              className="w-9 h-9 rounded-lg border border-[#676767] flex items-center justify-center text-white/80 hover:text-white hover:border-white transition-colors bg-[#252525]"
            >
              <LinkIcon className="w-4 h-4" />
            </a>
          </div>

          {/* Copyright Notice */}
          <p className="font-[family-name:var(--font-lato)] text-sm lg:text-[17px] text-[#A6A6A6] tracking-wide text-center sm:text-right">
            &copy; 2026 EPIC J&uacute;nior &middot; Universidade do Minho &middot; All rights
            reserved
          </p>
        </div>
      </div>
    </footer>
  );
}
