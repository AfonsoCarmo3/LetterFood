"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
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
  const isClient = useIsClient();
  const { user } = useLetterFood();
  const { showToast } = useToast();

  const requireAuth = useCallback(
    (reason = "Inicia sessão para continuar.") => {
      if (user) return true;
      showToast(reason, "info");
      // Read the current URL at click time (no usePathname: keeps callers Suspense-free).
      const here = `${window.location.pathname}${window.location.search}`;
      router.push(signInHref(here || "/"));
      return false;
    },
    [user, showToast, router],
  );

  return { user, isReady: isClient, requireAuth };
}
