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
    <header className="w-full bg-[#1D1D1D] h-[100px] lg:h-[125px] flex items-center justify-between px-6 lg:px-14 select-none border-b border-white/10 shadow-md">
      {/* Brand Logo with Letterboxd-inspired three-tone accents */}
      <Link
        href="/"
        className="flex items-center gap-3 group cursor-pointer"
        aria-label="LetterFood Início"
      >
        {/* Three dots badge (Letterboxd tribute in food palette: Orange / Green / Yellow) */}
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-[#FF6B4A]" />
          <div className="w-3 h-3 rounded-full bg-[#00E054]" />
          <div className="w-3 h-3 rounded-full bg-[#40BCF4]" />
        </div>
        <span className="font-sans font-extrabold text-2xl lg:text-3xl tracking-tight text-white transition-opacity group-hover:opacity-90">
          Letter<span className="text-[#FF6B4A]">Food</span>
        </span>
      </Link>

      {/* Navigation & User Profile */}
      <div className="flex items-center gap-6 lg:gap-10">
        <nav className="flex items-center gap-6 lg:gap-8" aria-label="Menu Principal">
          {navLinks.map((link, index) => (
            <Link
              key={`${link.label}-${index}`}
              href={link.href}
              className="text-sm lg:text-base font-semibold tracking-wider text-zinc-300 hover:text-white transition-colors duration-150 uppercase"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Search Icon */}
        <button
          type="button"
          aria-label="Pesquisar"
          className="text-zinc-300 hover:text-[#FF6B4A] transition-colors p-2 cursor-pointer"
        >
          <Search className="w-6 h-6 lg:w-7 lg:h-7 stroke-[2.2]" />
        </button>

        {/* Vertical Separator */}
        <div
          className="hidden sm:block w-[1px] h-[35px] lg:h-[45px] bg-white/20 rounded-full"
          aria-hidden="true"
        />

        {/* User Profile Initials Pill (Letterboxd Style) */}
        <Link
          href="/perfil"
          aria-label={`Perfil de ${userName}`}
          className="flex items-center gap-2 group cursor-pointer"
        >
          <div className="w-10 h-10 lg:w-11 lg:h-11 rounded-full bg-gradient-to-tr from-zinc-800 to-zinc-700 border-2 border-white/30 group-hover:border-[#FF6B4A] flex items-center justify-center transition-all shadow-inner">
            <span className="text-xs lg:text-sm font-bold text-white tracking-wider">
              {userInitials}
            </span>
          </div>
          <ChevronDown className="w-4 h-4 text-zinc-400 group-hover:text-white transition-colors hidden sm:block" />
        </Link>
      </div>
    </header>
  );
}
