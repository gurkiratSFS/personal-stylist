import type { Json } from "@/lib/database.types";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";
import type { NormalizedTrendDraft } from "@/lib/trends/schemas";

type JsonObject = Exclude<Json, string | number | boolean | null | Json[]>;

function asJsonObject(value: Record<string, unknown>): JsonObject {
  return value as JsonObject;
}

export async function upsertTrendDraft(draft: NormalizedTrendDraft) {
  const supabase = createServiceSupabaseClient();

  let sourceId: string | null = null;
  if (draft.source) {
    const { data: source, error: sourceError } = await supabase
      .from("trend_sources")
      .upsert(
        {
          provider: draft.provider,
          external_id: draft.source.external_id,
          name: draft.source.name,
          homepage_url: draft.source.homepage_url ?? null,
          is_active: true,
        },
        { onConflict: "provider,external_id" },
      )
      .select("id")
      .single();
    if (sourceError) throw new Error(sourceError.message);
    sourceId = source.id;
  }

  // Keep the first category assignment for a provider key so a later category
  // pass cannot steal the row (empty Fashion / full Grooming after shared hits).
  const { data: existing } = await supabase
    .from("trends")
    .select("id, category")
    .eq("provider", draft.provider)
    .eq("external_key", draft.external_key)
    .maybeSingle();

  if (existing && existing.category !== draft.category) {
    return existing.id;
  }

  const { data: trend, error: trendError } = await supabase
    .from("trends")
    .upsert(
      {
        provider: draft.provider,
        external_key: draft.external_key,
        title: draft.title,
        description: draft.description,
        category: draft.category,
        region: draft.region,
        status: draft.status,
        source_url: draft.source_url,
        published_at: draft.published_at.toISOString(),
        freshness_computed_at: new Date().toISOString(),
        source_id: sourceId,
        raw_metadata: asJsonObject(draft.raw_metadata),
        is_active: true,
      },
      { onConflict: "provider,external_key" },
    )
    .select("id")
    .single();

  if (trendError || !trend) {
    throw new Error(trendError?.message || "Could not upsert trend.");
  }

  await supabase.from("trend_media").delete().eq("trend_id", trend.id);
  if (draft.media.length) {
    const { error: mediaError } = await supabase.from("trend_media").insert(
      draft.media.map((item, index) => ({
        trend_id: trend.id,
        media_type: item.media_type,
        media_url: item.media_url,
        width: item.width ?? null,
        height: item.height ?? null,
        sort_order: index,
      })),
    );
    if (mediaError) throw new Error(mediaError.message);
  }

  if (draft.video) {
    const { error: videoError } = await supabase.from("trend_videos").upsert(
      {
        trend_id: trend.id,
        platform: draft.video.platform,
        video_id: draft.video.video_id,
        title: draft.video.title,
        thumbnail_url: draft.video.thumbnail_url ?? null,
        embed_url: draft.video.embed_url ?? null,
        published_at: draft.video.published_at
          ? draft.video.published_at.toISOString()
          : null,
      },
      { onConflict: "trend_id,platform,video_id" },
    );
    if (videoError) throw new Error(videoError.message);
  }

  return trend.id;
}

export async function upsertTrendDrafts(drafts: NormalizedTrendDraft[]) {
  let upserted = 0;
  const errors: string[] = [];
  for (const draft of drafts) {
    try {
      await upsertTrendDraft(draft);
      upserted += 1;
    } catch (error) {
      errors.push(
        error instanceof Error ? error.message : "upsert_failed",
      );
    }
  }
  return { upserted, errors };
}
