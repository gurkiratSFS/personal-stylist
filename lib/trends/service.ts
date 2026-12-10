import { createServiceSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { freshnessLabel, freshnessRank } from "@/lib/trends/freshness";
import { getTrendProviderStatus } from "@/lib/trends/providers/registry";
import type { SaveInspiration } from "@/lib/trends/schemas";
import {
  saveInspirationSchema,
  unsaveInspirationSchema,
} from "@/lib/trends/schemas";

const TREND_COLUMNS =
  "id, title, description, category, region, status, source_url, published_at, freshness_computed_at, provider, external_key, source_id, is_active, created_at";

export async function getDiscoverProviderStatus() {
  return getTrendProviderStatus();
}

async function loadStyleHints(userId: string) {
  const supabase = createServiceSupabaseClient();
  const [{ data: style }, { data: profile }] = await Promise.all([
    supabase
      .from("style_profiles")
      .select("preferred_styles, fashion_categories")
      .eq("user_id", userId)
      .maybeSingle(),
    supabase.from("profiles").select("country").eq("id", userId).maybeSingle(),
  ]);
  return {
    preferredStyles: style?.preferred_styles ?? [],
    fashionCategories: style?.fashion_categories ?? [],
    country: profile?.country?.trim().toUpperCase() || null,
  };
}

function scoreTrend(input: {
  title: string;
  description: string;
  category: string;
  region: string;
  publishedAt: string;
  preferredStyles: string[];
  fashionCategories: string[];
  country: string | null;
}) {
  let score = freshnessRank(freshnessLabel(input.publishedAt)) * 10;
  if (input.country && input.region.toUpperCase() === input.country) score += 8;
  if (input.region === "global") score += 2;

  const haystack =
    `${input.category} ${input.title} ${input.description}`.toLowerCase();
  for (const value of [...input.preferredStyles, ...input.fashionCategories]) {
    const token = value.toLowerCase().replace(/_/g, " ").trim();
    if (!token) continue;
    if (haystack.includes(token) || haystack.includes(token.slice(0, 6))) {
      score += 4;
    }
  }
  // Prefer matching the active category chip intent when browsing "For you".
  if (input.fashionCategories.some((c) => c.includes(input.category))) {
    score += 2;
  }
  return score;
}

export const DISCOVER_PAGE_SIZE = 12;

export async function listDiscoverFeed(userId: string, options?: {
  category?: string;
  region?: "for_you" | "global" | "country";
  q?: string;
  limit?: number;
  offset?: number;
}) {
  const supabase = await createServerSupabaseClient();
  const hints = await loadStyleHints(userId);
  const limit = options?.limit ?? DISCOVER_PAGE_SIZE;
  const offset = Math.max(0, options?.offset ?? 0);
  const queryText = options?.q?.trim().toLowerCase() ?? "";

  let query = supabase
    .from("trends")
    .select(
      `${TREND_COLUMNS}, trend_media(id, media_type, media_url, width, height, sort_order), trend_videos(id, platform, video_id, title, thumbnail_url, embed_url, published_at)`,
    )
    .eq("is_active", true)
    .order("published_at", { ascending: false })
    .limit(200);

  if (options?.category) {
    query = query.eq("category", options.category);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  const rows = (data ?? []).map((trend) => {
    const score = scoreTrend({
      title: trend.title,
      description: trend.description ?? "",
      category: trend.category,
      region: trend.region,
      publishedAt: trend.published_at,
      preferredStyles: hints.preferredStyles,
      fashionCategories: hints.fashionCategories,
      country: hints.country,
    });
    return {
      ...trend,
      freshness: freshnessLabel(trend.published_at),
      score,
      media: (trend.trend_media ?? []).sort(
        (a, b) => a.sort_order - b.sort_order,
      ),
      videos: trend.trend_videos ?? [],
    };
  });

  let filtered = rows;
  if (options?.region === "global") {
    filtered = rows.filter((row) => row.region === "global");
  } else if (options?.region === "country" && hints.country) {
    filtered = rows.filter(
      (row) => row.region.toUpperCase() === hints.country,
    );
  } else {
    // for_you: keep all, rank by score
    filtered = [...rows].sort((a, b) => b.score - a.score);
  }

  if (queryText) {
    filtered = filtered.filter((row) => {
      const haystack =
        `${row.title} ${row.description ?? ""} ${row.category}`.toLowerCase();
      return haystack.includes(queryText);
    });
  }

  const { data: saved } = await supabase
    .from("saved_inspirations")
    .select("trend_id")
    .eq("user_id", userId);
  const savedIds = new Set((saved ?? []).map((s) => s.trend_id));

  const page = filtered.slice(offset, offset + limit);
  const hasMore = offset + limit < filtered.length;

  return {
    country: hints.country,
    providers: getTrendProviderStatus(),
    hasMore,
    offset,
    limit,
    total: filtered.length,
    items: page.map((item) => ({
      ...item,
      saved: savedIds.has(item.id),
    })),
  };
}

export async function getTrendDetail(userId: string, trendId: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("trends")
    .select(
      `${TREND_COLUMNS}, trend_media(id, media_type, media_url, width, height, sort_order), trend_videos(id, platform, video_id, title, thumbnail_url, embed_url, published_at), trend_sources(id, provider, name, homepage_url)`,
    )
    .eq("id", trendId)
    .eq("is_active", true)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;

  const { data: saved } = await supabase
    .from("saved_inspirations")
    .select("id, notes, created_at")
    .eq("user_id", userId)
    .eq("trend_id", trendId)
    .maybeSingle();

  return {
    ...data,
    freshness: freshnessLabel(data.published_at),
    media: (data.trend_media ?? []).sort((a, b) => a.sort_order - b.sort_order),
    videos: data.trend_videos ?? [],
    source: data.trend_sources,
    saved: Boolean(saved),
    savedMeta: saved,
  };
}

export async function listSavedInspirations(userId: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("saved_inspirations")
    .select(
      `id, notes, created_at, trend_id, trends(${TREND_COLUMNS}, trend_media(id, media_type, media_url, sort_order))`,
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => ({
    ...row,
    trend: row.trends
      ? {
          ...row.trends,
          freshness: freshnessLabel(row.trends.published_at),
          media: (row.trends.trend_media ?? []).sort(
            (a, b) => a.sort_order - b.sort_order,
          ),
        }
      : null,
  }));
}

export async function saveInspiration(userId: string, input: SaveInspiration) {
  const values = saveInspirationSchema.parse(input);
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("saved_inspirations")
    .upsert(
      {
        user_id: userId,
        trend_id: values.trend_id,
        video_id: values.video_id ?? null,
        notes: values.notes ?? null,
      },
      { onConflict: "user_id,trend_id" },
    )
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function unsaveInspiration(userId: string, trendId: string) {
  const values = unsaveInspirationSchema.parse({ trend_id: trendId });
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("saved_inspirations")
    .delete()
    .eq("user_id", userId)
    .eq("trend_id", values.trend_id);
  if (error) throw new Error(error.message);
}

export async function listFreshTrendsForHome(limit = 4) {
  const supabase = createServiceSupabaseClient();
  const { data, error } = await supabase
    .from("trends")
    .select(
      "id, title, category, provider, published_at, trend_media(media_url, media_type, sort_order)",
    )
    .eq("is_active", true)
    .order("published_at", { ascending: false })
    .limit(limit);
  if (error) return [];
  return (data ?? []).map((trend) => ({
    id: trend.id,
    title: trend.title,
    category: trend.category,
    provider: trend.provider,
    freshness: freshnessLabel(trend.published_at),
    image:
      (trend.trend_media ?? []).sort((a, b) => a.sort_order - b.sort_order)[0]
        ?.media_url ?? null,
  }));
}
