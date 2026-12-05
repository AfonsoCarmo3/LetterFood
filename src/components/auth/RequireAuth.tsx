"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { useLetterFood } from "@/context/LetterFoodContext";
import { useIsClient } from "@/hooks/useIsClient";
import { signInHref } from "@/hooks/useAuthGuard";

/**
 * Renders `children` only for signed-in users. Visitors are redirected to
 * /entrar and come back to this page after signing in.
 */
export function RequireAuth({ children }: { children: ReactNode }) {
  const isClient = useIsClient();
  const { user } = useLetterFood();
  const router = useRouter();
  const pathname = usePathname() ?? "/";
  const href = signInHref(pathname);

  useEffect(() => {
    if (isClient && !user) router.replace(href);
  }, [isClient, user, router, href]);

  if (isClient && user) return <>{children}</>;

  return (
    <div className="flex-1 flex flex-col items-center justify-center py-24 px-6 text-center">
      {isClient && (
        <>
          <Lock className="w-8 h-8 text-zinc-500 mb-3" />
          <p className="text-zinc-300">Esta página é privada.</p>
          <Link
            href={href}
            className="mt-4 px-5 py-2.5 rounded-full bg-[#FF6B4A] text-white text-sm font-semibold"
          >
            Iniciar sessão
          </Link>
        </>
      )}
    </div>
  );
}
