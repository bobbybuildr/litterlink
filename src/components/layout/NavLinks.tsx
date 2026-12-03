"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  {
    href: "/events",
    label: "Events",
    activeClassName: "bg-brand/20 text-brand",
    inactiveClassName: "text-forest hover:text-forest/80",
  },
  {
    href: "/groups",
    label: "Groups",
    activeClassName: "bg-brand/20 text-brand",
    inactiveClassName: "text-forest hover:text-forest/80",
  },
  {
    href: "/impact",
    label: "Impact",
    activeClassName: "bg-brand/20 text-brand",
    inactiveClassName: "text-forest hover:text-forest/80",
  }
];

interface NavLinksProps {
  className?: string;
  linkClassName?: string;
  onLinkClick?: () => void;
}

export function NavLinks({
  className,
  linkClassName,
  onLinkClick,
}: NavLinksProps) {
  const pathname = usePathname();
  const isActiveLink = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav className={cn("flex items-center gap-1 sm:gap-4 sm:ml-6", className)}>
      {links.map(({ href, label, activeClassName, inactiveClassName }) => (
        <Link
          key={href}
          href={href}
          onClick={onLinkClick}
          aria-current={isActiveLink(href) ? "page" : undefined}
          className={cn(
            "rounded-md px-3 py-1.5 text-md font-bold transition-colors",
            isActiveLink(href) ? activeClassName : inactiveClassName,
            linkClassName
          )}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
