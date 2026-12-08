import type { FreshnessLabel } from "@/lib/trends/options";

const MS_PER_DAY = 86_400_000;

export function daysSince(publishedAt: Date, now = new Date()): number {
  return Math.floor((now.getTime() - publishedAt.getTime()) / MS_PER_DAY);
}

export function freshnessLabel(
  publishedAt: Date | string,
  now = new Date(),
): FreshnessLabel {
  const date =
    typeof publishedAt === "string" ? new Date(publishedAt) : publishedAt;
  if (Number.isNaN(date.getTime())) return "older";
  const days = daysSince(date, now);
  if (days < 0) return "fresh";
  if (days < 7) return "fresh";
  if (days < 30) return "recent";
  return "older";
}

export function freshnessRank(label: FreshnessLabel): number {
  if (label === "fresh") return 3;
  if (label === "recent") return 2;
  return 1;
}
