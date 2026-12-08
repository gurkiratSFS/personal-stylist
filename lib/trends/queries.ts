import {
  CATEGORY_QUERY_HINTS,
  type TrendCategory,
} from "@/lib/trends/options";

/** Turn style DNA tokens into search-safe phrases (`smart_casual` → `smart casual`). */
export function styleTokenToSearchPhrase(value: string) {
  return value.replace(/_/g, " ").trim();
}

/**
 * Category-first search phrases. Style DNA may refine the primary query, but
 * must never replace the category anchor (bare tokens like "classic" return junk).
 */
export function buildCategoryQueryHints(input: {
  category: TrendCategory;
  styleTokens?: string[];
}): string[] {
  const base = [...CATEGORY_QUERY_HINTS[input.category]];
  const styles = (input.styleTokens ?? [])
    .map(styleTokenToSearchPhrase)
    .filter(Boolean)
    .slice(0, 2);

  if (styles.length === 0) return base;

  const personalized = `${base[0]} ${styles.join(" ")}`.trim();
  return [personalized, ...base.slice(1)];
}

/** Providers always take the first hint; keep it category-anchored. */
export function primarySearchQuery(
  queryHints: string[],
  category: TrendCategory,
) {
  const fallback = CATEGORY_QUERY_HINTS[category][0];
  const candidate = queryHints[0]?.trim();
  if (!candidate) return fallback;
  // Reject bare single-token style dumps that aren't category phrases.
  if (!candidate.includes(" ") && !candidate.toLowerCase().includes(category)) {
    return fallback;
  }
  return candidate;
}
