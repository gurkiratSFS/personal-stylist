import { cacheLife, cacheTag } from "next/cache";

import { getPublicOptInLeaderboard } from "@/lib/habits/service";

/** Cached for the marketing landing shell — safe during Cache Components prerender. */
export async function getCachedPublicOptInLeaderboard(limit = 8) {
  "use cache";
  cacheTag("practice-board");
  cacheLife("minutes");
  return getPublicOptInLeaderboard(limit);
}
