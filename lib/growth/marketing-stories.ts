import { cacheLife, cacheTag } from "next/cache";

import { listActiveFeaturedStories } from "@/lib/growth/featuring";

export const GROWTH_STORIES_EXAMPLES = [
  {
    display_name: "Ava",
    blurb: "Seven days of practice and a clearer weekday rotation.",
    stats: { streak: 7, level: 4 },
  },
  {
    display_name: "Jordan",
    blurb: "Locked color, then rebuilt three work outfits from the closet.",
    stats: { wardrobe: 18, analyses: 6 },
  },
  {
    display_name: "Sam",
    blurb: "First analysis to a habit streak — small steps, steadier looks.",
    stats: { streak: 5, level: 3 },
  },
] as const;

export async function getCachedFeaturedGrowthStories(limit = 6) {
  "use cache";
  cacheTag("growth-stories");
  cacheLife("minutes");
  try {
    const rows = await listActiveFeaturedStories(limit);
    if (rows.length > 0) return { source: "live" as const, rows };
  } catch {
    // fall through to examples
  }
  return {
    source: "examples" as const,
    rows: GROWTH_STORIES_EXAMPLES.map((row, index) => ({
      id: `example-${index}`,
      display_name: row.display_name,
      blurb: row.blurb,
      stats: row.stats,
      approved_at: null,
    })),
  };
}
