"use client";

import { ModuleSubnav } from "@/components/app/module-subnav";

const SECTION_LINKS = [
  { href: "/color", label: "Your colors" },
  { href: "/color/explore", label: "Color ideas" },
  { href: "/color/results", label: "Adjust colors" },
] as const;

export function ColorSubnav() {
  return (
    <ModuleSubnav
      links={SECTION_LINKS}
      label="Color section"
      selectId="color-subnav"
    />
  );
}
