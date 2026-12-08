import Link from "next/link";

import { TREND_CATEGORIES } from "@/lib/trends/options";
import { cn } from "@/lib/utils";

const REGIONS = [
  { value: "for_you", label: "For you" },
  { value: "global", label: "Global" },
  { value: "country", label: "Your country" },
] as const;

export function DiscoverFilters({
  category,
  region,
  country,
}: {
  category?: string;
  region: string;
  country: string | null;
}) {
  function hrefFor(next: { category?: string | null; region?: string }) {
    const params = new URLSearchParams();
    const nextRegion = next.region ?? region;
    const nextCategory =
      next.category === null ? undefined : (next.category ?? category);
    if (nextRegion && nextRegion !== "for_you") params.set("region", nextRegion);
    if (nextCategory) params.set("category", nextCategory);
    const qs = params.toString();
    return qs ? `/discover?${qs}` : "/discover";
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {REGIONS.map((entry) => {
          const disabled = entry.value === "country" && !country;
          return (
            <Link
              key={entry.value}
              href={disabled ? "/discover" : hrefFor({ region: entry.value })}
              aria-disabled={disabled}
              className={cn(
                "rounded-lg border px-3 py-1.5 text-sm transition-colors",
                region === entry.value
                  ? "border-accent bg-mist text-foreground"
                  : "border-border text-muted-foreground hover:border-accent/40",
                disabled && "pointer-events-none opacity-40",
              )}
            >
              {entry.label}
              {entry.value === "country" && country ? ` (${country})` : ""}
            </Link>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-2">
        <Link
          href={hrefFor({ category: null })}
          className={cn(
            "rounded-lg border px-3 py-1.5 text-sm transition-colors",
            !category
              ? "border-accent bg-mist text-foreground"
              : "border-border text-muted-foreground hover:border-accent/40",
          )}
        >
          All
        </Link>
        {TREND_CATEGORIES.map((entry) => (
          <Link
            key={entry.value}
            href={hrefFor({ category: entry.value })}
            className={cn(
              "rounded-lg border px-3 py-1.5 text-sm transition-colors",
              category === entry.value
                ? "border-accent bg-mist text-foreground"
                : "border-border text-muted-foreground hover:border-accent/40",
            )}
          >
            {entry.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
