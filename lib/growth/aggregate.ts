import { analyzerTrendCopy, growthHeadline, growthSupporting } from "@/lib/growth/copy";
import { MILESTONE_DEFS, milestoneDef } from "@/lib/growth/milestones";
import { compareScoreWindows, hasEnoughGrowthSignal } from "@/lib/growth/stats";
import type { GrowthMilestoneEvent, GrowthStory } from "@/lib/growth/types";
import { ensureHabitProfile } from "@/lib/habits/service";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";

export { growthHeadline, growthSupporting };

export async function getGrowthStory(userId: string): Promise<GrowthStory> {
  const supabase = createServiceSupabaseClient();
  const profile = await ensureHabitProfile(userId);

  const [
    { data: milestones },
    { data: analyses },
    { data: wardrobeRows },
    { data: colorProfile },
    { data: latestWrap },
    { data: achievements },
  ] = await Promise.all([
    supabase
      .from("user_milestones")
      .select("code, earned_at")
      .eq("user_id", userId)
      .order("earned_at", { ascending: true }),
    supabase
      .from("outfit_analyses")
      .select("overall_score, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: true }),
    supabase
      .from("wardrobe_items")
      .select("id, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: true }),
    supabase
      .from("color_profiles")
      .select("id, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("monthly_recaps")
      .select("period_key, highlights, viewed_at")
      .eq("user_id", userId)
      .order("period_key", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("user_achievements")
      .select("earned_at, achievements(code, title, description)")
      .eq("user_id", userId)
      .order("earned_at", { ascending: true }),
  ]);

  const analysisScores = (analyses ?? []).map((row) => Number(row.overall_score));
  const trend = compareScoreWindows(analysisScores);
  const analysisCount = analyses?.length ?? 0;
  const wardrobeCount = wardrobeRows?.length ?? 0;
  const hasColorProfile = Boolean(colorProfile);

  const timeline: GrowthMilestoneEvent[] = [];

  for (const row of milestones ?? []) {
    const def = milestoneDef(row.code);
    timeline.push({
      code: row.code,
      title: def?.title ?? row.code,
      description: def?.description ?? "Milestone earned.",
      earnedAt: row.earned_at,
      source: "milestone",
    });
  }

  for (const row of achievements ?? []) {
    const ach = row.achievements as {
      code?: string;
      title?: string;
      description?: string;
    } | null;
    if (!ach?.code) continue;
    if (timeline.some((m) => m.code === ach.code)) continue;
    timeline.push({
      code: ach.code,
      title: ach.title ?? ach.code,
      description: ach.description ?? "Achievement unlocked.",
      earnedAt: row.earned_at,
      source: "achievement",
    });
  }

  // Infer display milestones from data if not yet awarded (read-only story).
  if (analysisCount > 0 && !timeline.some((m) => m.code === "first_analysis")) {
    const first = analyses![0]!;
    timeline.push({
      code: "first_analysis",
      title: MILESTONE_DEFS.first_analysis.title,
      description: MILESTONE_DEFS.first_analysis.description,
      earnedAt: first.created_at,
      source: "inferred",
    });
  }
  if (hasColorProfile && !timeline.some((m) => m.code === "color_locked")) {
    timeline.push({
      code: "color_locked",
      title: MILESTONE_DEFS.color_locked.title,
      description: MILESTONE_DEFS.color_locked.description,
      earnedAt: colorProfile!.created_at,
      source: "inferred",
    });
  }
  if (wardrobeCount >= 10 && !timeline.some((m) => m.code === "wardrobe_10")) {
    const tenth = wardrobeRows![9]!;
    timeline.push({
      code: "wardrobe_10",
      title: MILESTONE_DEFS.wardrobe_10.title,
      description: MILESTONE_DEFS.wardrobe_10.description,
      earnedAt: tenth.created_at,
      source: "inferred",
    });
  }

  timeline.sort(
    (a, b) => new Date(a.earnedAt).getTime() - new Date(b.earnedAt).getTime(),
  );

  const eventSignals =
    (analysisCount > 0 ? 1 : 0) +
    (wardrobeCount > 0 ? 1 : 0) +
    (hasColorProfile ? 1 : 0) +
    (profile.points > 0 ? 1 : 0);

  const hasEnoughSignal = hasEnoughGrowthSignal(timeline.length, eventSignals);

  const nextSteps: GrowthStory["nextSteps"] = [];
  if (analysisCount === 0) {
    nextSteps.push({ label: "Analyze a look", href: "/analyze" });
  }
  if (wardrobeCount < 5) {
    nextSteps.push({ label: "Add wardrobe pieces", href: "/wardrobe" });
  }
  if (!hasColorProfile) {
    nextSteps.push({ label: "Lock your colors", href: "/color" });
  }
  if (nextSteps.length === 0) {
    nextSteps.push({ label: "Keep today's practice", href: "/habits" });
  }

  return {
    hasEnoughSignal,
    milestones: timeline,
    analysisCount,
    wardrobeCount,
    hasColorProfile,
    analyzerTrend: {
      ...trend,
      copy: analyzerTrendCopy(trend.earlyAvg, trend.recentAvg, trend.sampleSize),
    },
    practice: {
      points: profile.points,
      level: profile.level,
      currentStreak: profile.current_streak,
      longestStreak: profile.longest_streak,
      growthFeatureOptIn: profile.growth_feature_opt_in ?? false,
    },
    latestWrap: latestWrap
      ? {
          periodKey: latestWrap.period_key,
          highlights: latestWrap.highlights ?? [],
          viewedAt: latestWrap.viewed_at,
        }
      : null,
    nextSteps: nextSteps.slice(0, 3),
  };
}
