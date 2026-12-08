import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getColorProfileForUser } from "@/lib/color/service";
import { getHabitsHomeSignals } from "@/lib/habits/service";
import {
  listOutfitUploadsNeedingAttention,
  listRecentAnalyses,
} from "@/lib/outfits/service";
import { listCalendarEntries } from "@/lib/wardrobe/service";

function toIsoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function topCategoryFromScores(categoryScores: unknown): string | null {
  if (!Array.isArray(categoryScores)) return null;
  let best: { name: string; score: number } | null = null;
  for (const entry of categoryScores) {
    if (
      !entry ||
      typeof entry !== "object" ||
      typeof (entry as { name?: unknown }).name !== "string" ||
      typeof (entry as { score?: unknown }).score !== "number"
    ) {
      continue;
    }
    const name = (entry as { name: string }).name;
    const score = (entry as { score: number }).score;
    if (!best || score > best.score) best = { name, score };
  }
  return best?.name ?? null;
}

export async function getHomeInsights(userId: string) {
  const supabase = await createServerSupabaseClient();
  const today = new Date();
  const weekEnd = new Date(today);
  weekEnd.setDate(today.getDate() + 7);
  const fromDate = toIsoDate(today);
  const toDate = toIsoDate(weekEnd);

  const [
    recentAnalyses,
    attentionUploads,
    colorProfile,
    calendarEntries,
    wardrobeCountResult,
    draftCountResult,
    comboCountResult,
    savedCountResult,
    analysisCountResult,
    groomingCountResult,
    habitsSignals,
    scoreRowsResult,
    categoryRowsResult,
  ] = await Promise.all([
    listRecentAnalyses(userId, 4),
    listOutfitUploadsNeedingAttention(userId, 5),
    getColorProfileForUser(userId),
    listCalendarEntries(userId, fromDate, toDate),
    supabase
      .from("wardrobe_items")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .neq("status", "archived"),
    supabase
      .from("wardrobe_items")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("status", "draft"),
    supabase
      .from("outfit_combinations")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId),
    supabase
      .from("saved_looks")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId),
    supabase
      .from("outfit_analyses")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId),
    supabase
      .from("grooming_sessions")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId),
    getHabitsHomeSignals(userId),
    supabase
      .from("outfit_analyses")
      .select("overall_score")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("wardrobe_items")
      .select("category")
      .eq("user_id", userId)
      .neq("status", "archived")
      .not("category", "is", null)
      .limit(200),
  ]);

  const scores = (scoreRowsResult.data ?? [])
    .map((row) => row.overall_score)
    .filter((score): score is number => typeof score === "number");
  const averageScore =
    scores.length > 0
      ? Math.round((scores.reduce((sum, n) => sum + n, 0) / scores.length) * 10) /
        10
      : null;

  const categoryCounts = new Map<string, number>();
  for (const row of categoryRowsResult.data ?? []) {
    if (!row.category) continue;
    categoryCounts.set(
      row.category,
      (categoryCounts.get(row.category) ?? 0) + 1,
    );
  }
  const topCategories = [...categoryCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([category, count]) => ({ category, count }));

  const latest = recentAnalyses[0] ?? null;
  const latestStrength =
    Array.isArray(latest?.strengths) && latest.strengths[0]
      ? String(latest.strengths[0])
      : null;
  const latestImprovement =
    Array.isArray(latest?.improvements) && latest.improvements[0]
      ? String(latest.improvements[0])
      : null;

  return {
    counts: {
      analyses: analysisCountResult.count ?? 0,
      wardrobeItems: wardrobeCountResult.count ?? 0,
      wardrobeDrafts: draftCountResult.count ?? 0,
      combinations: comboCountResult.count ?? 0,
      savedLooks: savedCountResult.count ?? 0,
      groomingSessions: groomingCountResult.count ?? 0,
      attentionUploads: attentionUploads.length,
      plannedThisWeek: calendarEntries.length,
      overdueReminders: habitsSignals.overdueReminderCount,
      activeChallenges: habitsSignals.activeChallengeCount,
      habitStreak: habitsSignals.currentStreak,
      habitPoints: habitsSignals.points,
      habitsActivity: habitsSignals.hasAnyActivity,
    },
    habits: habitsSignals,
    averageScore,
    topCategories,
    recentLooks: recentAnalyses.map((item) => ({
      id: item.id,
      title: item.outfits?.title?.trim() || "Outfit analysis",
      score: item.overall_score,
      summary: item.summary,
      topCategory: topCategoryFromScores(item.category_scores),
      signedUrl: item.signedUrl,
      createdAt: item.created_at,
    })),
    latestInsight: latest
      ? {
          id: latest.id,
          score: latest.overall_score,
          summary: latest.summary,
          strength: latestStrength,
          improvement: latestImprovement,
          signedUrl: latest.signedUrl,
        }
      : null,
    attentionUploads: attentionUploads.map((item) => ({
      id: item.outfitId,
      title: item.title?.trim() || "Outfit upload",
      reason:
        item.errorTitle ||
        item.error ||
        (item.state === "in_progress"
          ? "Analysis in progress"
          : item.state === "failed"
            ? "Analysis failed"
            : "Draft — ready to analyze"),
      state: item.state,
    })),
    color: colorProfile
      ? {
          undertone: colorProfile.effective.undertone,
          confidence: colorProfile.effective.confidence,
          summary: colorProfile.effective.summary,
          palette: colorProfile.effective.palette.slice(0, 6),
        }
      : null,
    plannedLooks: calendarEntries.slice(0, 4).map((entry) => ({
      id: entry.id,
      date: entry.scheduled_date,
      title: entry.combination?.title?.trim() || "Planned look",
      notes: entry.notes,
    })),
  };
}

export type HomeInsights = Awaited<ReturnType<typeof getHomeInsights>>;
