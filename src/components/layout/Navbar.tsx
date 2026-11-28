import Image from "next/image";
import Link from "next/link";
import { Search, ChevronDown } from "lucide-react";
import type { NavLinkItem } from "@/types/homepage";

interface NavbarProps {
  navLinks?: NavLinkItem[];
  userName?: string;
  userInitials?: string;
}

const DEFAULT_NAV_LINKS: NavLinkItem[] = [
  { label: "PRATOS", href: "#pratos" },
  { label: "RESTAURANTES", href: "#restaurantes" },
  { label: "LISTAS", href: "#listas" },
];

export function Navbar({
  navLinks = DEFAULT_NAV_LINKS,
  userName = "João Carmo",
  userInitials = "JC",
}: NavbarProps) {
  return (
    <header className="w-full bg-[#1D1D1D] select-none border-b border-white/10 shadow-md">
      <div className="app-container h-[68px] lg:h-[78px] flex items-center justify-between">
        {/* Official Brand Logo on Top Left */}
        <Link
          href="/"
          className="flex items-center group cursor-pointer transition-opacity hover:opacity-90 py-1"
          aria-label="LetterFood Início"
        >
          <Image
            src="/brand/logo-letterfood.png"
            alt="LetterFood"
            width={200}
            height={36}
            priority
            className="h-7 sm:h-8 lg:h-8.5 w-auto object-contain"
          />
        </Link>

        {/* Navigation & User Profile */}
        <div className="flex items-center gap-4 lg:gap-7">
          <nav className="flex items-center gap-4 lg:gap-6" aria-label="Menu Principal">
            {navLinks.map((link, index) => (
              <Link
                key={`${link.label}-${index}`}
                href={link.href}
                className="text-xs lg:text-sm font-semibold tracking-wider text-zinc-300 hover:text-white transition-colors duration-150 uppercase"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Search Icon */}
          <button
            type="button"
            aria-label="Pesquisar"
            className="text-zinc-300 hover:text-[#FF6B4A] transition-colors p-1.5 cursor-pointer"
          >
            <Search className="w-5 h-5 lg:w-5.5 lg:h-5.5 stroke-[2.2]" />
          </button>

          {/* Vertical Separator */}
          <div
            className="hidden sm:block w-[1px] h-[26px] lg:h-[32px] bg-white/20 rounded-full"
            aria-hidden="true"
          />

          {/* User Profile Initials Pill (Letterboxd Style) */}
          <Link
            href="/perfil"
            aria-label={`Perfil de ${userName}`}
            className="flex items-center gap-1.5 group cursor-pointer"
          >
            <div className="w-8 h-8 lg:w-9 lg:h-9 rounded-full bg-gradient-to-tr from-zinc-800 to-zinc-700 border-2 border-white/30 group-hover:border-[#FF6B4A] flex items-center justify-center transition-all shadow-inner">
              <span className="text-[11px] lg:text-xs font-bold text-white tracking-wider">
                {userInitials}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-zinc-400 group-hover:text-white transition-colors hidden sm:block" />
          </Link>
        </div>
      </div>
    </header>
  );
}
