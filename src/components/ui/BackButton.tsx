"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

interface BackButtonProps {
  /** Where to go when there is no previous page (e.g. the page was opened from a link). */
  fallbackHref?: string;
  className?: string;
}

/** Discreet "Voltar" link: goes back in history, or to `fallbackHref` on a fresh tab. */
export function BackButton({ fallbackHref = "/", className = "" }: BackButtonProps) {
  const router = useRouter();

  const goBack = () => {
    if (window.history.length > 1) router.back();
    else router.push(fallbackHref);
  };

  return (
    <button
      type="button"
      onClick={goBack}
      className={`inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-200 cursor-pointer transition-colors ${className}`}
    >
      <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
      Voltar
    </button>
  );
}
