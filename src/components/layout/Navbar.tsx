import Image from "next/image";
import Link from "next/link";
import { Search, ChevronDown } from "lucide-react";
import { ScrollHeader } from "@/components/motion/ScrollHeader";
import type { NavLinkItem } from "@/types/homepage";

interface NavbarProps {
  navLinks?: NavLinkItem[];
  userName?: string;
  userInitials?: string;
}

const DEFAULT_NAV_LINKS: NavLinkItem[] = [
  { label: "PRATOS", href: "/pratos" },
  { label: "RESTAURANTES", href: "/restaurantes" },
  { label: "LISTAS", href: "/listas" },
  { label: "PLANOS", href: "/planos" },
];

export function Navbar({
  navLinks = DEFAULT_NAV_LINKS,
  userName = "João Carmo",
  userInitials = "JC",
}: NavbarProps) {
  return (
    <ScrollHeader>
      <div className="app-container h-[78px] lg:h-[90px] flex items-center justify-between">
        {/* Official Brand Logo on Top Left */}
        <Link
          href="/"
          className="flex items-center group cursor-pointer transition-opacity hover:opacity-90 py-1"
          aria-label="LetterFood Início"
        >
          <Image
            src="/brand/logo-letterfood.png"
            alt="LetterFood"
            width={210}
            height={38}
            priority
            className="h-8 sm:h-8.5 lg:h-9.5 w-auto object-contain"
          />
        </Link>

        {/* Navigation & User Profile */}
        <div className="flex items-center gap-4 lg:gap-8">
          <nav className="flex items-center gap-4 lg:gap-7" aria-label="Menu Principal">
            {navLinks.map((link, index) => (
              <Link
                key={`${link.label}-${index}`}
                href={link.href}
                className="text-xs sm:text-sm lg:text-[15px] font-semibold tracking-wider text-zinc-300 hover:text-white transition-colors duration-150 uppercase"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Search Icon */}
          <Link
            href="/pratos"
            aria-label="Pesquisar"
            className="text-zinc-300 hover:text-[#FF6B4A] transition-colors p-1.5 cursor-pointer"
          >
            <Search className="w-5 h-5 lg:w-6 lg:h-6 stroke-[2.2]" />
          </Link>

          {/* Vertical Separator */}
          <div
            className="hidden sm:block w-[1px] h-[28px] lg:h-[34px] bg-white/20 rounded-full"
            aria-hidden="true"
          />

          {/* User Profile Initials Pill (Letterboxd Style) */}
          <Link
            href="/perfil"
            aria-label={`Perfil de ${userName}`}
            className="flex items-center gap-1.5 group cursor-pointer"
          >
            <div className="w-8.5 h-8.5 lg:w-9.5 lg:h-9.5 rounded-full bg-gradient-to-tr from-zinc-800 to-zinc-700 border-2 border-white/30 group-hover:border-[#FF6B4A] flex items-center justify-center transition-all shadow-inner">
              <span className="text-xs font-bold text-white tracking-wider">{userInitials}</span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-zinc-400 group-hover:text-white transition-colors hidden sm:block" />
          </Link>
        </div>
      </div>
    </ScrollHeader>
  );
}
