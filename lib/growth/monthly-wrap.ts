import { monthlyHighlightTemplates } from "@/lib/growth/copy";
import {
  compareScoreWindows,
  monthBoundsUtc,
  previousPeriodKey,
} from "@/lib/growth/stats";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";
import type { Json } from "@/lib/database.types";

export type MonthlyRecapStats = {
  analysisCount: number;
  wardrobeAdded: number;
  pointsEarned: number;
  challengesCompleted: number;
  groomingSessions: number;
  colorUpdates: number;
  earlyAvgScore: number | null;
  recentAvgScore: number | null;
};

export async function isActiveForMonth(
  userId: string,
  periodKey: string,
): Promise<boolean> {
  const { start, end } = monthBoundsUtc(periodKey);
  const startIso = start.toISOString();
  const endIso = end.toISOString();
  const supabase = createServiceSupabaseClient();

  const checks = await Promise.all([
    supabase
      .from("point_events")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .gte("created_at", startIso)
      .lt("created_at", endIso),
    supabase
      .from("outfit_analyses")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .gte("created_at", startIso)
      .lt("created_at", endIso),
    supabase
      .from("wardrobe_items")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .gte("created_at", startIso)
      .lt("created_at", endIso),
    supabase
      .from("color_profiles")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .gte("created_at", startIso)
      .lt("created_at", endIso),
    supabase
      .from("grooming_sessions")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .gte("created_at", startIso)
      .lt("created_at", endIso),
  ]);

  return checks.some((c) => (c.count ?? 0) > 0);
}

export async function buildMonthlyRecapStats(
  userId: string,
  periodKey: string,
): Promise<MonthlyRecapStats> {
  const { start, end } = monthBoundsUtc(periodKey);
  const startIso = start.toISOString();
  const endIso = end.toISOString();
  const supabase = createServiceSupabaseClient();

  const [
    analyses,
    wardrobe,
    points,
    challenges,
    grooming,
    color,
  ] = await Promise.all([
    supabase
      .from("outfit_analyses")
      .select("overall_score, created_at")
      .eq("user_id", userId)
      .gte("created_at", startIso)
      .lt("created_at", endIso)
      .order("created_at", { ascending: true }),
    supabase
      .from("wardrobe_items")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .gte("created_at", startIso)
      .lt("created_at", endIso),
    supabase
      .from("point_events")
      .select("amount")
      .eq("user_id", userId)
      .gte("created_at", startIso)
      .lt("created_at", endIso),
    supabase
      .from("user_challenges")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("status", "completed")
      .gte("completed_at", startIso)
      .lt("completed_at", endIso),
    supabase
      .from("grooming_sessions")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .gte("created_at", startIso)
      .lt("created_at", endIso),
    supabase
      .from("color_profiles")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .gte("updated_at", startIso)
      .lt("updated_at", endIso),
  ]);

  const scores = (analyses.data ?? []).map((r) => Number(r.overall_score));
  const trend = compareScoreWindows(scores);
  const pointsEarned = (points.data ?? []).reduce(
    (sum, row) => sum + (row.amount > 0 ? row.amount : 0),
    0,
  );

  return {
    analysisCount: analyses.data?.length ?? 0,
    wardrobeAdded: wardrobe.count ?? 0,
    pointsEarned,
    challengesCompleted: challenges.count ?? 0,
    groomingSessions: grooming.count ?? 0,
    colorUpdates: color.count ?? 0,
    earlyAvgScore: trend.earlyAvg,
    recentAvgScore: trend.recentAvg,
  };
}

export async function upsertMonthlyRecap(userId: string, periodKey: string) {
  const stats = await buildMonthlyRecapStats(userId, periodKey);
  const highlights = monthlyHighlightTemplates(stats);
  const supabase = createServiceSupabaseClient();
  const { data, error } = await supabase
    .from("monthly_recaps")
    .upsert(
      {
        user_id: userId,
        period_key: periodKey,
        stats: stats as unknown as Json,
        highlights,
      },
      { onConflict: "user_id,period_key" },
    )
    .select("id, user_id, period_key, stats, highlights, viewed_at, created_at")
    .single();
  if (error || !data) {
    throw new Error(error?.message ?? "Could not upsert monthly recap.");
  }
  return data;
}

export async function getMonthlyRecap(userId: string, periodKey: string) {
  const supabase = createServiceSupabaseClient();
  const { data, error } = await supabase
    .from("monthly_recaps")
    .select("id, period_key, stats, highlights, viewed_at, created_at")
    .eq("user_id", userId)
    .eq("period_key", periodKey)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

export async function markMonthlyRecapViewed(userId: string, periodKey: string) {
  const supabase = createServiceSupabaseClient();
  await supabase
    .from("monthly_recaps")
    .update({ viewed_at: new Date().toISOString() })
    .eq("user_id", userId)
    .eq("period_key", periodKey)
    .is("viewed_at", null);
}

/**
 * Generate wraps for the previous calendar month for active users only.
 * Scans habit_profiles with recent activity as a candidate pool, then gates.
 */
export async function runMonthlyWrapsCron(options?: {
  periodKey?: string;
  limit?: number;
}) {
  const periodKey = options?.periodKey ?? previousPeriodKey();
  const limit = options?.limit ?? 500;
  const supabase = createServiceSupabaseClient();

  // Candidate pool: anyone with habit activity in/near that month
  const { start } = monthBoundsUtc(periodKey);
  const lookback = new Date(start);
  lookback.setUTCDate(lookback.getUTCDate() - 7);

  const { data: candidates, error } = await supabase
    .from("habit_profiles")
    .select("user_id")
    .gte("updated_at", lookback.toISOString())
    .limit(limit);

  if (error) throw new Error(error.message);

  let created = 0;
  let skipped = 0;
  let failed = 0;

  // Also include users with analyses/wardrobe that month even without habit updates
  const { end } = monthBoundsUtc(periodKey);
  const [{ data: analysisUsers }, { data: wardrobeUsers }] = await Promise.all([
    supabase
      .from("outfit_analyses")
      .select("user_id")
      .gte("created_at", start.toISOString())
      .lt("created_at", end.toISOString())
      .limit(limit),
    supabase
      .from("wardrobe_items")
      .select("user_id")
      .gte("created_at", start.toISOString())
      .lt("created_at", end.toISOString())
      .limit(limit),
  ]);

  const userIds = new Set<string>();
  for (const row of candidates ?? []) userIds.add(row.user_id);
  for (const row of analysisUsers ?? []) userIds.add(row.user_id);
  for (const row of wardrobeUsers ?? []) userIds.add(row.user_id);

  for (const userId of userIds) {
    try {
      const active = await isActiveForMonth(userId, periodKey);
      if (!active) {
        skipped += 1;
        continue;
      }
      await upsertMonthlyRecap(userId, periodKey);
      created += 1;
    } catch (err) {
      failed += 1;
      console.error("[monthly-wraps]", userId, err);
    }
  }

  return { periodKey, candidates: userIds.size, created, skipped, failed };
}
