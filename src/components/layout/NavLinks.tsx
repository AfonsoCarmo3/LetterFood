"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import type { NavLinkItem } from "@/types/homepage";
import { ScrollTopLink } from "./ScrollTopLink";

const BASE =
  "relative text-xs sm:text-sm lg:text-[15px] font-semibold tracking-wider uppercase transition-colors duration-150 py-1";

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Links({ links, pathname }: { links: NavLinkItem[]; pathname: string }) {
  return (
    <>
      {links.map((link, index) => {
        const active = isActive(pathname, link.href);
        return (
          <ScrollTopLink
            key={`${link.label}-${index}`}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`${BASE} ${active ? "text-[#FF6B4A]" : "text-zinc-300 hover:text-white"}`}
          >
            {link.label}
            <span
              aria-hidden="true"
              className={`absolute left-0 right-0 -bottom-1 h-[2px] rounded-full bg-[#FF6B4A] transition-transform origin-left ${
                active ? "scale-x-100" : "scale-x-0"
              }`}
            />
          </ScrollTopLink>
        );
      })}
    </>
  );
}

function ActiveLinks({ links }: { links: NavLinkItem[] }) {
  const pathname = usePathname() ?? "/";
  return <Links links={links} pathname={pathname} />;
}

/** Main navigation; the current section is highlighted in the brand orange. */
export function NavLinks({ links }: { links: NavLinkItem[] }) {
  return (
    <nav className="flex items-center gap-4 lg:gap-7" aria-label="Menu Principal">
      <Suspense fallback={<Links links={links} pathname="" />}>
        <ActiveLinks links={links} />
      </Suspense>
    </nav>
  );
}
