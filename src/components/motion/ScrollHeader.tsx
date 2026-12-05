"use client";

import { useState } from "react";
import { useScroll, useMotionValueEvent } from "framer-motion";
import type { ReactNode } from "react";

interface ScrollHeaderProps {
  children: ReactNode;
  className?: string;
}

export function ScrollHeader({ children, className = "" }: ScrollHeaderProps) {
  const { scrollY } = useScroll();
  const [isScrolled, setIsScrolled] = useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    const next = latest > 24;
    if (next !== isScrolled) {
      setIsScrolled(next);
    }
  });

  return (
    <header
      className={`sticky top-0 z-50 w-full select-none border-b transition-colors duration-300 ${
        isScrolled
          ? "bg-[#1D1D1D]/80 backdrop-blur-md border-white/15 shadow-lg"
          : "bg-[#1D1D1D] border-white/10 shadow-md"
      } ${className}`}
    >
      {children}
    </header>
  );
}
