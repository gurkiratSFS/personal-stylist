"use client";

import { ModuleSubnav } from "@/components/app/module-subnav";

const SECTION_LINKS = [
  { href: "/wardrobe", label: "Closet" },
  { href: "/wardrobe/combinations", label: "Build looks" },
  { href: "/wardrobe/calendar", label: "Plan days" },
] as const;

export function WardrobeSubnav() {
  return (
    <ModuleSubnav
      links={SECTION_LINKS}
      label="Wardrobe section"
      selectId="wardrobe-subnav"
    />
  );
}
