"use client";

import { ModuleSubnav } from "@/components/app/module-subnav";

const SECTION_LINKS = [
  { href: "/grooming", label: "Studio" },
  { href: "/grooming/results", label: "Past plans" },
  { href: "/grooming/routines", label: "Routines" },
] as const;

export function GroomingSubnav() {
  return (
    <ModuleSubnav
      links={SECTION_LINKS}
      label="Grooming section"
      selectId="grooming-subnav"
    />
  );
}
