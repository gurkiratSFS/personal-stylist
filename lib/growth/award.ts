import {
  type MilestoneCode,
  milestoneDef,
} from "@/lib/growth/milestones";
import type { Json } from "@/lib/database.types";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";

export type AwardedMilestone = {
  code: string;
  title: string;
  celebration: string;
};

/** Award a single milestone if not already earned. Returns newly awarded or null. */
export async function awardMilestone(
  userId: string,
  code: MilestoneCode,
  meta: Record<string, Json | undefined> = {},
): Promise<AwardedMilestone | null> {
  const supabase = createServiceSupabaseClient();
  const { data: existing } = await supabase
    .from("user_milestones")
    .select("code")
    .eq("user_id", userId)
    .eq("code", code)
    .maybeSingle();
  if (existing) return null;

  const { error } = await supabase.from("user_milestones").insert({
    user_id: userId,
    code,
    meta: meta as Json,
  });
  if (error) {
    if (error.code === "23505") return null;
    console.error("[growth/award]", error.message);
    return null;
  }
  const def = milestoneDef(code);
  if (!def) return null;
  return {
    code: def.code,
    title: def.title,
    celebration: def.celebration,
  };
}

export async function awardFirstAnalysis(userId: string) {
  return awardMilestone(userId, "first_analysis");
}

export async function awardColorLocked(userId: string) {
  return awardMilestone(userId, "color_locked");
}

export async function syncWardrobeMilestones(userId: string) {
  const supabase = createServiceSupabaseClient();
  const { count } = await supabase
    .from("wardrobe_items")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);
  const n = count ?? 0;
  const awarded: AwardedMilestone[] = [];
  if (n >= 10) {
    const m = await awardMilestone(userId, "wardrobe_10", { count: n });
    if (m) awarded.push(m);
  }
  if (n >= 25) {
    const m = await awardMilestone(userId, "wardrobe_25", { count: n });
    if (m) awarded.push(m);
  }
  return awarded;
}

export async function syncPracticeMilestones(
  userId: string,
  practice: {
    level: number;
    current_streak: number;
    challenges_completed?: number;
  },
) {
  const awarded: AwardedMilestone[] = [];
  if (practice.current_streak >= 7) {
    const m = await awardMilestone(userId, "streak_7", {
      streak: practice.current_streak,
    });
    if (m) awarded.push(m);
  }
  if ((practice.challenges_completed ?? 0) >= 1) {
    const m = await awardMilestone(userId, "first_challenge");
    if (m) awarded.push(m);
  }
  if (practice.level >= 5) {
    const m = await awardMilestone(userId, "level_5", { level: practice.level });
    if (m) awarded.push(m);
  }
  if (practice.level >= 10) {
    const m = await awardMilestone(userId, "level_10", { level: practice.level });
    if (m) awarded.push(m);
  }
  return awarded;
}
