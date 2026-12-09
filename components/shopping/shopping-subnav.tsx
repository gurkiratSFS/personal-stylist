"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/shopping", label: "Search", exact: true },
  { href: "/shopping/wishlist", label: "Wishlist", exact: false },
] as const;

export function ShoppingSubnav() {
  const pathname = usePathname();
  return (
    <nav className="flex flex-wrap gap-3 text-sm" aria-label="Shopping">
      {LINKS.map((link) => {
        const active = link.exact
          ? pathname === link.href
          : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "underline-offset-4",
              active
                ? "text-foreground underline"
                : "text-muted-foreground hover:underline",
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
