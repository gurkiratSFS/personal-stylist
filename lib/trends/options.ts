export const TREND_CATEGORIES = [
  { value: "fashion", label: "Fashion" },
  { value: "footwear", label: "Footwear" },
  { value: "accessories", label: "Accessories" },
  { value: "beauty", label: "Beauty" },
  { value: "grooming", label: "Grooming" },
] as const;

export const TREND_STATUSES = [
  { value: "emerging", label: "Emerging" },
  { value: "growing", label: "Growing" },
  { value: "established", label: "Established" },
  { value: "unknown", label: "Unlabeled" },
] as const;

export const TREND_PROVIDERS = [
  { value: "youtube", label: "YouTube" },
  { value: "pinterest", label: "Pinterest" },
] as const;

export const FRESHNESS_LABELS = [
  { value: "fresh", label: "Fresh", maxDays: 7 },
  { value: "recent", label: "Recent", maxDays: 30 },
  { value: "older", label: "Older", maxDays: Infinity },
] as const;

export type TrendCategory = (typeof TREND_CATEGORIES)[number]["value"];
export type TrendProvider = (typeof TREND_PROVIDERS)[number]["value"];
export type FreshnessLabel = (typeof FRESHNESS_LABELS)[number]["value"];

export function optionValues<T extends readonly { value: string }[]>(
  options: T,
): T[number]["value"][] {
  return options.map((option) => option.value);
}

export function labelFor(
  options: readonly { value: string; label: string }[],
  value: string | null | undefined,
) {
  if (!value) return null;
  return options.find((option) => option.value === value)?.label ?? value;
}

/** Default search queries per category for provider refresh. */
export const CATEGORY_QUERY_HINTS: Record<TrendCategory, string[]> = {
  fashion: [
    "men fashion trends 2026",
    "menswear outfit inspiration street style",
    "capsule wardrobe styling tips",
  ],
  footwear: [
    "sneaker trends 2026",
    "mens shoes fashion styling",
    "footwear trends outfit",
  ],
  accessories: [
    "mens accessories trends watches bags belts 2026",
    "fashion jewelry handbags scarves trends",
    "statement accessories styling tips",
  ],
  beauty: [
    "makeup trends 2026 beauty tutorial",
    "skincare routine tips glowing skin",
    "natural everyday makeup look",
  ],
  grooming: [
    "mens grooming guide haircut beard 2026",
    "modern mens hairstyle trends explained",
    "beard grooming routine style tips men",
  ],
};
