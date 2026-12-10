"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Search } from "lucide-react";

import { TREND_CATEGORIES } from "@/lib/trends/options";

const REGIONS = [
  { value: "for_you", label: "For you" },
  { value: "global", label: "Global" },
  { value: "country", label: "Your country" },
] as const;

const DEBOUNCE_MS = 350;

export function DiscoverFilters({
  category,
  region,
  country,
  q = "",
}: {
  category?: string;
  region: string;
  country: string | null;
  q?: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(q);
  const [, startTransition] = useTransition();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const skipNextDebounce = useRef(false);

  useEffect(() => {
    skipNextDebounce.current = true;
    setQuery(q);
  }, [q]);

  function pushFilters(next: {
    category?: string | null;
    region?: string;
    q?: string | null;
  }) {
    const params = new URLSearchParams();
    const nextRegion = next.region ?? region;
    const nextCategory =
      next.category === null ? undefined : (next.category ?? category);
    const nextQ =
      next.q === null
        ? undefined
        : (next.q !== undefined ? next.q : query).trim() || undefined;

    if (nextRegion && nextRegion !== "for_you") params.set("region", nextRegion);
    if (nextCategory) params.set("category", nextCategory);
    if (nextQ) params.set("q", nextQ);
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/discover?${qs}` : "/discover");
    });
  }

  useEffect(() => {
    if (skipNextDebounce.current) {
      skipNextDebounce.current = false;
      return;
    }
    if (query === q) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      pushFilters({ q: query.trim() || null });
    }, DEBOUNCE_MS);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- debounce on query only
  }, [query]);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative min-w-0 flex-1">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search trends…"
          aria-label="Search trends"
          className="h-11 w-full rounded-xl border border-input bg-transparent pr-3 pl-10 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      </div>

      <div className="flex shrink-0 gap-2">
        <label className="sr-only" htmlFor="discover-region">
          Region
        </label>
        <select
          id="discover-region"
          className="h-11 min-w-[9.5rem] rounded-xl border border-input bg-transparent px-2.5 text-sm"
          value={region}
          onChange={(event) => {
            const value = event.target.value;
            if (value === "country" && !country) return;
            pushFilters({ region: value, q: query.trim() || null });
          }}
        >
          {REGIONS.map((entry) => (
            <option
              key={entry.value}
              value={entry.value}
              disabled={entry.value === "country" && !country}
            >
              {entry.label}
              {entry.value === "country" && country ? ` (${country})` : ""}
            </option>
          ))}
        </select>

        <label className="sr-only" htmlFor="discover-category">
          Category
        </label>
        <select
          id="discover-category"
          className="h-11 min-w-[9.5rem] rounded-xl border border-input bg-transparent px-2.5 text-sm"
          value={category ?? ""}
          onChange={(event) => {
            const value = event.target.value;
            pushFilters({
              category: value ? value : null,
              q: query.trim() || null,
            });
          }}
        >
          <option value="">All categories</option>
          {TREND_CATEGORIES.map((entry) => (
            <option key={entry.value} value={entry.value}>
              {entry.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
