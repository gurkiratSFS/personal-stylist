"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export type ModuleSubnavLink = {
  href: string;
  label: string;
};

function isSectionActive(pathname: string, href: string, rootHref: string) {
  if (href === rootHref) return pathname === rootHref;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function ModuleSubnav({
  links,
  label,
  selectId,
}: {
  links: readonly ModuleSubnavLink[];
  label: string;
  selectId: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const rootHref = links[0]?.href ?? "/";
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  const activeHref =
    pendingHref ??
    links.find((item) => isSectionActive(pathname, item.href, rootHref))?.href ??
    rootHref;

  return (
    <div className="sticky top-0 z-20 mb-8 -mx-1 border-b border-border bg-background/95 px-1 py-3 backdrop-blur supports-[backdrop-filter]:bg-background/80 md:top-0">
      <div className="sm:hidden">
        <Label htmlFor={selectId} className="sr-only">
          {label}
        </Label>
        <select
          id={selectId}
          className="h-11 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm"
          value={activeHref}
          onChange={(event) => {
            const href = event.target.value;
            setPendingHref(href);
            router.push(href);
          }}
        >
          {links.map((item) => (
            <option key={item.href} value={item.href}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      <div
        className="hidden gap-1 sm:flex sm:flex-wrap"
        role="tablist"
        aria-label={label}
      >
        {links.map((item) => {
          const active = item.href === activeHref;
          return (
            <Link
              key={item.href}
              href={item.href}
              role="tab"
              aria-selected={active}
              onClick={() => setPendingHref(item.href)}
              className={cn(
                "relative px-3 py-2 text-sm transition-colors",
                active
                  ? "font-medium text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.label}
              <span
                className={cn(
                  "absolute inset-x-2 -bottom-[0.8rem] h-0.5 rounded-full transition-colors",
                  active ? "bg-primary" : "bg-transparent",
                )}
                aria-hidden
              />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
