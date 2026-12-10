"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

export const PROFILE_SECTIONS = [
  { id: "account", label: "Account" },
  { id: "style-dna", label: "Style DNA" },
  { id: "preferences", label: "Preferences" },
  { id: "appearance", label: "Appearance" },
  { id: "photos", label: "Photos" },
] as const;

export function ProfileSectionNav() {
  const [activeId, setActiveId] = useState<string>(PROFILE_SECTIONS[0].id);

  useEffect(() => {
    const nodes = PROFILE_SECTIONS.map((section) =>
      document.getElementById(section.id),
    ).filter((node): node is HTMLElement => Boolean(node));

    if (!nodes.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-20% 0px -55% 0px", threshold: [0.1, 0.35, 0.6] },
    );

    for (const node of nodes) observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <nav
      aria-label="Profile sections"
      className="sticky top-0 z-20 -mx-1 border-b border-border bg-background/95 px-1 pb-0 pt-3 backdrop-blur supports-[backdrop-filter]:bg-background/80"
    >
      <div className="flex gap-1 overflow-x-auto overflow-y-hidden pb-3 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {PROFILE_SECTIONS.map((section) => {
          const active = activeId === section.id;
          return (
            <Link
              key={section.id}
              href={`#${section.id}`}
              className={cn(
                "relative shrink-0 px-3 py-2 text-sm transition-colors",
                active
                  ? "font-medium text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {section.label}
              <span
                className={cn(
                  "absolute inset-x-2 bottom-0 h-0.5 rounded-full",
                  active ? "bg-primary" : "bg-transparent",
                )}
                aria-hidden
              />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
