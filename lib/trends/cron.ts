import { createServiceSupabaseClient } from "@/lib/supabase/admin";
import { TREND_CATEGORIES } from "@/lib/trends/options";
import { upsertTrendDrafts } from "@/lib/trends/ingest";
import {
  getConfiguredTrendProviders,
  getTrendProviderStatus,
} from "@/lib/trends/providers/registry";
import { buildCategoryQueryHints } from "@/lib/trends/queries";

export type TrendsRefreshResult = {
  providers: Array<{
    id: string;
    configured: boolean;
    ok?: boolean;
    skipped?: boolean;
    drafts: number;
    upserted: number;
    error?: string;
  }>;
  upsertedTotal: number;
};

export async function refreshTrendsFromProviders(options?: {
  region?: string;
  maxPerCategory?: number;
  /** Soft-delete prior catalog rows before ingest (used after bad query seeds). */
  deactivateExisting?: boolean;
}): Promise<TrendsRefreshResult> {
  const region = options?.region || "global";
  const maxPerCategory = options?.maxPerCategory ?? 6;
  const configured = getConfiguredTrendProviders();
  const status = getTrendProviderStatus();

  const results: TrendsRefreshResult["providers"] = status.map((entry) => ({
    id: entry.id,
    configured: entry.configured,
    drafts: 0,
    upserted: 0,
    skipped: !entry.configured,
    error: entry.configured ? undefined : "not_configured",
  }));

  let upsertedTotal = 0;

  const supabase = createServiceSupabaseClient();

  if (options?.deactivateExisting) {
    await supabase
      .from("trends")
      .update({ is_active: false })
      .eq("is_active", true);
  }

  // Soft personalization seeds from Style DNA — never used as the sole query.
  const { data: styleRows } = await supabase
    .from("style_profiles")
    .select("preferred_styles, fashion_categories")
    .limit(40);

  // Prefer style adjectives only — fashion_categories like "menswear" muddy
  // footwear/beauty/grooming searches into generic outfit results.
  const styleBoosts = new Set<string>();
  const fashionBoosts = new Set<string>();
  for (const row of styleRows ?? []) {
    for (const style of row.preferred_styles ?? []) styleBoosts.add(style);
    for (const cat of row.fashion_categories ?? []) fashionBoosts.add(cat);
  }

  for (const adapter of configured) {
    let draftsCollected = 0;
    let upserted = 0;
    let lastError: string | undefined;

    for (const category of TREND_CATEGORIES) {
      // Only fashion searches get Style DNA phrase modifiers. Other categories
      // stay on strict category queries so "classic/minimal" does not drown them.
      const styleTokens =
        category.value === "fashion"
          ? [...styleBoosts, ...fashionBoosts].slice(0, 3)
          : [];
      const queryHints = buildCategoryQueryHints({
        category: category.value,
        styleTokens,
      });

      const fetchResult = await adapter.fetchTrends({
        category: category.value,
        region,
        queryHints,
        max: maxPerCategory,
      });

      if (!fetchResult.ok) {
        lastError = fetchResult.error;
        continue;
      }

      draftsCollected += fetchResult.drafts.length;
      const { upserted: count, errors } = await upsertTrendDrafts(
        fetchResult.drafts,
      );
      upserted += count;
      if (errors[0]) lastError = errors[0];
    }

    const slot = results.find((r) => r.id === adapter.id);
    if (slot) {
      slot.ok = !lastError || upserted > 0;
      slot.skipped = false;
      slot.drafts = draftsCollected;
      slot.upserted = upserted;
      slot.error = lastError;
    }
    upsertedTotal += upserted;
  }

  return { providers: results, upsertedTotal };
}
