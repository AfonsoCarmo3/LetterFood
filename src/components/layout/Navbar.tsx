import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import type { NavLinkItem } from "@/types/homepage";

interface NavbarProps {
  navLinks?: NavLinkItem[];
  userName?: string;
  avatarSrc?: string;
}

const DEFAULT_NAV_LINKS: NavLinkItem[] = [
  { label: "LOGO", href: "#" },
  { label: "LOGO", href: "#" },
  { label: "LOGO", href: "#" },
];

export function Navbar({
  navLinks = DEFAULT_NAV_LINKS,
  userName = "João Carmo",
  avatarSrc = "/images/avatar-user.png",
}: NavbarProps) {
  return (
    <header className="w-full bg-[#1D1D1D] h-[110px] lg:h-[149px] flex items-center justify-between px-6 lg:px-14 select-none border-b border-white/5 shadow-md">
      {/* Brand Logo */}
      <Link
        href="/"
        className="flex items-center gap-2 group cursor-pointer"
        aria-label="LetterFood Início"
      >
        <span className="font-sans font-bold text-3xl lg:text-4xl tracking-tight text-white transition-opacity group-hover:opacity-90">
          Letter<span className="text-[#FF6B4A]">Food</span>
        </span>
      </Link>

      {/* Navigation & User Profile */}
      <div className="flex items-center gap-6 lg:gap-10">
        <nav className="flex items-center gap-6 lg:gap-10" aria-label="Menu Principal">
          {navLinks.map((link, index) => (
            <Link
              key={`${link.label}-${index}`}
              href={link.href}
              className="text-lg lg:text-[26px] font-medium text-white/95 hover:text-white transition-colors duration-150"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Search Icon */}
        <button
          type="button"
          aria-label="Pesquisar"
          className="text-white hover:text-[#FF6B4A] transition-colors p-2 cursor-pointer"
        >
          <Search className="w-8 h-8 lg:w-9 lg:h-9 stroke-[2.2]" />
        </button>

        {/* Vertical Separator */}
        <div
          className="hidden sm:block w-[3px] h-[50px] lg:h-[65px] bg-[#DAD9D9] rounded-full"
          aria-hidden="true"
        />

        {/* User Avatar */}
        <Link
          href="/perfil"
          aria-label={`Perfil de ${userName}`}
          className="relative w-[60px] h-[60px] lg:w-[83px] lg:h-[83px] rounded-full overflow-hidden border-2 border-white/40 hover:border-[#FF6B4A] transition-all flex-shrink-0 cursor-pointer shadow-inner"
        >
          <Image
            src={avatarSrc}
            alt={userName}
            fill
            className="object-cover object-top"
            sizes="(max-width: 1024px) 60px, 83px"
            priority
          />
        </Link>
      </div>
    </header>
  );
}
