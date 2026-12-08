"use client";

import { ModuleSubnav } from "@/components/app/module-subnav";

const SECTION_LINKS = [
  { href: "/analyze", label: "Get feedback" },
  { href: "/analyze/history", label: "Past reports" },
  { href: "/analyze/compare", label: "Compare looks" },
] as const;

export function AnalyzeSubnav() {
  return (
    <ModuleSubnav
      links={SECTION_LINKS}
      label="Analyzer section"
      selectId="analyze-subnav"
    />
  );
}
