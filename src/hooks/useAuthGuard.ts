"use client";

import { useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useLetterFood } from "@/context/LetterFoodContext";
import { useToast } from "@/context/ToastContext";
import { useIsClient } from "./useIsClient";

/** Sign-in URL that brings the user back to `path` afterwards. */
export function signInHref(path: string): string {
  return `/entrar?next=${encodeURIComponent(path)}`;
}

/**
 * Gate for actions that need a session (reserve, review, lists...).
 * `requireAuth()` returns true when signed in; otherwise it sends the user to
 * /entrar (returning here afterwards) and returns false.
 */
export function useAuthGuard() {
  const router = useRouter();
  const pathname = usePathname();
  const isClient = useIsClient();
  const { user } = useLetterFood();
  const { showToast } = useToast();

  const requireAuth = useCallback(
    (reason = "Inicia sessão para continuar.") => {
      if (user) return true;
      showToast(reason, "info");
      router.push(signInHref(pathname ?? "/"));
      return false;
    },
    [user, showToast, router, pathname],
  );

  return { user, isReady: isClient, requireAuth };
}
