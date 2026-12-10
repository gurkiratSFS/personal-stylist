"use client";

import { ModuleSubnav } from "@/components/app/module-subnav";

const SECTION_LINKS = [
  { href: "/habits", label: "Today" },
  { href: "/habits/growth", label: "Growth" },
  { href: "/habits/progress", label: "Progress" },
] as const;

export function HabitsSubnav() {
  return (
    <ModuleSubnav
      links={SECTION_LINKS}
      label="Habits section"
      selectId="habits-subnav"
    />
  );
}
