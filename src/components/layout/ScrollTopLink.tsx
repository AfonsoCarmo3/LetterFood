"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

/**
 * Link that, when it points to the page already open, glides back to the top
 * instead of doing nothing (logo, current section in the menu).
 */
export function ScrollTopLink({ href, onClick, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      href={href}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || typeof href !== "string") return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        if (window.location.pathname === href && !window.location.search) {
          e.preventDefault();
          const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
        }
      }}
      {...props}
    />
  );
}
