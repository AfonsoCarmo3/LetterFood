"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  CalendarDays,
  ChevronDown,
  Crown,
  LogIn,
  LogOut,
  Stamp,
  User,
} from "lucide-react";
import { useLetterFood } from "@/context/LetterFoodContext";
import { useIsClient } from "@/hooks/useIsClient";
import { useToast } from "@/context/ToastContext";

interface UserMenuProps {
  /** Overrides for static renders (tests, storybook); otherwise the session user is used. */
  userName?: string;
  userInitials?: string;
}

const itemClass =
  "flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-sm text-zinc-200 hover:bg-white/10 hover:text-white transition-colors cursor-pointer";

export function UserMenu({ userName, userInitials }: UserMenuProps) {
  const router = useRouter();
  const isClient = useIsClient();
  const { user, selectedPlan, signOut } = useLetterFood();
  const [open, setOpen] = useState(false);
  const { showToast } = useToast();
  const containerRef = useRef<HTMLDivElement>(null);

  const name = userName ?? user?.name;
  const initials = userInitials ?? user?.initials;

  useEffect(() => {
    if (!open) return;
    const handlePointer = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  // Session lives in localStorage: render a neutral placeholder until hydrated.
  if (!isClient) {
    return <div className="w-8.5 h-8.5 lg:w-9.5 lg:h-9.5 rounded-full bg-white/10" aria-hidden />;
  }

  if (!name || !initials) {
    return (
      <Link
        href="/entrar"
        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FF6B4A] text-white text-xs sm:text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
      >
        <LogIn className="w-4 h-4" />
        <span className="hidden sm:inline">Iniciar sessão</span>
        <span className="sm:hidden">Entrar</span>
      </Link>
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={`Perfil de ${name}`}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-1.5 group cursor-pointer"
      >
        <div className="relative w-8.5 h-8.5 lg:w-9.5 lg:h-9.5 rounded-full bg-gradient-to-tr from-zinc-800 to-zinc-700 border-2 border-white/30 group-hover:border-[#FF6B4A] flex items-center justify-center transition-all shadow-inner">
          <span className="text-xs font-bold text-white tracking-wider">{initials}</span>
          {selectedPlan === "pro" && (
            <Crown
              className="absolute -top-2 -right-1.5 w-3.5 h-3.5 text-[#FFB800] fill-[#FFB800]"
              aria-label="Pro"
            />
          )}
        </div>
        <ChevronDown
          className={`w-3.5 h-3.5 text-zinc-400 group-hover:text-white transition-transform hidden sm:block ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-3 w-60 rounded-2xl bg-[#1D1D1D] border border-white/15 shadow-2xl p-2 z-50"
        >
          <div className="px-3 py-2 border-b border-white/10 mb-1">
            <p className="text-sm font-semibold text-white truncate">{name}</p>
            {user?.email && <p className="text-xs text-zinc-400 truncate">{user.email}</p>}
            <p className="text-[11px] mt-1 font-semibold uppercase tracking-wider text-[#FF6B4A]">
              {selectedPlan === "pro" ? "LetterFood Pro" : "Plano gratuito"}
            </p>
          </div>
          <Link href="/perfil" role="menuitem" className={itemClass} onClick={() => setOpen(false)}>
            <User className="w-4 h-4" /> O meu perfil
          </Link>
          <Link
            href="/passaporte"
            role="menuitem"
            className={itemClass}
            onClick={() => setOpen(false)}
          >
            <Stamp className="w-4 h-4" /> O meu passaporte
          </Link>
          <Link
            href="/perfil/quero-provar"
            role="menuitem"
            className={itemClass}
            onClick={() => setOpen(false)}
          >
            <Bookmark className="w-4 h-4" /> Quero provar
          </Link>
          <Link
            href="/restaurantes#reservas"
            role="menuitem"
            className={itemClass}
            onClick={() => setOpen(false)}
          >
            <CalendarDays className="w-4 h-4" /> As minhas reservas
          </Link>
          <Link href="/planos" role="menuitem" className={itemClass} onClick={() => setOpen(false)}>
            <Crown className="w-4 h-4" /> {selectedPlan === "pro" ? "O meu plano" : "Passar a Pro"}
          </Link>
          <div className="border-t border-white/10 mt-1 pt-1">
            <button
              type="button"
              role="menuitem"
              className={`${itemClass} text-red-300 hover:text-red-200`}
              onClick={() => {
                setOpen(false);
                signOut();
                showToast("Sessão terminada.", "info");
                router.push("/");
              }}
            >
              <LogOut className="w-4 h-4" /> Terminar sessão
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
