import { createServiceSupabaseClient } from "@/lib/supabase/admin";
import type { Json } from "@/lib/database.types";

export async function submitFeaturedStoryRequest(
  userId: string,
  input: {
    displayName: string;
    blurb: string;
    stats: Record<string, string | number>;
    shareCardId?: string;
  },
) {
  const supabase = createServiceSupabaseClient();
  const { data: profile } = await supabase
    .from("habit_profiles")
    .select("growth_feature_opt_in")
    .eq("user_id", userId)
    .maybeSingle();

  if (!profile?.growth_feature_opt_in) {
    throw new Error("Turn on growth featuring before submitting a story.");
  }

  const { data, error } = await supabase
    .from("featured_growth_stories")
    .insert({
      user_id: userId,
      display_name: input.displayName.slice(0, 40),
      blurb: input.blurb.slice(0, 280),
      stats: input.stats as unknown as Json,
      share_card_id: input.shareCardId ?? null,
      is_active: false,
      approved_at: null,
    })
    .select("id")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Could not submit featured story.");
  }
  return data;
}

export async function listActiveFeaturedStories(limit = 6) {
  const supabase = createServiceSupabaseClient();
  const { data, error } = await supabase
    .from("featured_growth_stories")
    .select("id, display_name, blurb, stats, approved_at")
    .eq("is_active", true)
    .not("approved_at", "is", null)
    .order("approved_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return data ?? [];
}
