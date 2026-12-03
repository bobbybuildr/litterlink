"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

/** Pixels the page must scroll before the navbar gets its background back. */
const SCROLL_THRESHOLD = 8;

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

const getScrolled = () => window.scrollY > SCROLL_THRESHOLD;
const getScrolledOnServer = () => false;

interface NavbarShellProps {
  children: ReactNode;
  className?: string;
}

/**
 * The sticky header. On the homepage, from `md` up, it has no background until the page scrolls, so the hero photo
 * (pulled up by `--navbar-height`) runs behind the right-hand side of the navbar. On narrower screens the hero is
 * stacked and the navbar keeps its background.
 */
export function NavbarShell({ children, className }: NavbarShellProps) {
  const pathname = usePathname();
  const scrolled = useSyncExternalStore(subscribeToScroll, getScrolled, getScrolledOnServer);
  const overHero = pathname === "/" && !scrolled;

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-b border-gray-200 bg-white/90 backdrop-blur-sm transition-colors",
        overHero && "md:border-transparent md:bg-transparent md:backdrop-blur-none",
        className
      )}
    >
      {children}
    </header>
  );
}
