import {
  matchingChallengesForEvent,
  type HabitCreditEvent,
} from "@/lib/habits/credit";
import { HabitsError } from "@/lib/habits/errors";
import { computeLevel, selectNewlyEarnedAchievements } from "@/lib/habits/points";
import { selectDailyPulse, type PulseCandidate } from "@/lib/habits/pulse";
import type {
  CompleteChallenge,
  CompleteJournalChallenge,
  CreateGoal,
  CreateReminder,
  EnrollChallenge,
} from "@/lib/habits/schemas";
import {
  calendarDateInTimezone,
  localWallTimeToUtcIso,
  periodKeyForCadence,
  todayBoundsUtc,
} from "@/lib/habits/scheduling";
import { applyActivityToStreak } from "@/lib/habits/streaks";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

async function getProfileTimezone(userId: string): Promise<string> {
  const supabase = createServiceSupabaseClient();
  const { data } = await supabase
    .from("profiles")
    .select("timezone")
    .eq("id", userId)
    .maybeSingle();
  return data?.timezone?.trim() || "UTC";
}

const HABIT_PROFILE_COLUMNS =
  "user_id, points, level, current_streak, longest_streak, last_activity_on, leaderboard_opt_in, growth_feature_opt_in, created_at, updated_at";

export async function ensureHabitProfile(userId: string) {
  const supabase = createServiceSupabaseClient();
  const { data: existing } = await supabase
    .from("habit_profiles")
    .select(HABIT_PROFILE_COLUMNS)
    .eq("user_id", userId)
    .maybeSingle();
  if (existing) return existing;

  // Upsert: Home/Habits can call this concurrently (insights + pulse), and a
  // plain insert races on habit_profiles_pkey for brand-new users.
  const { error: upsertError } = await supabase
    .from("habit_profiles")
    .upsert(
      { user_id: userId },
      { onConflict: "user_id", ignoreDuplicates: true },
    );
  if (upsertError) {
    throw new HabitsError(upsertError.message);
  }

  const { data, error } = await supabase
    .from("habit_profiles")
    .select(HABIT_PROFILE_COLUMNS)
    .eq("user_id", userId)
    .single();
  if (error || !data) {
    throw new HabitsError(error?.message || "Could not create habit profile.");
  }
  return data;
}

async function recordActivityAndAwards(
  userId: string,
  awards: Array<{
    amount: number;
    reason: string;
    ref_type?: string;
    ref_id?: string;
  }>,
  countersExtra?: Partial<{
    challenges_completed: number;
    goals_completed: number;
    reminders_honored: number;
  }>,
) {
  const supabase = createServiceSupabaseClient();
  const timezone = await getProfileTimezone(userId);
  const now = new Date();
  const activityOn = calendarDateInTimezone(now, timezone);
  const profile = await ensureHabitProfile(userId);

  const streak = applyActivityToStreak(
    {
      current_streak: profile.current_streak,
      longest_streak: profile.longest_streak,
      last_activity_on: profile.last_activity_on,
    },
    activityOn,
  );

  let points = profile.points;
  for (const award of awards) {
    if (!award.amount) continue;
    const { error } = await supabase.from("point_events").insert({
      user_id: userId,
      amount: award.amount,
      reason: award.reason,
      ref_type: award.ref_type ?? null,
      ref_id: award.ref_id ?? null,
    });
    if (error) throw new HabitsError(error.message);
    points += award.amount;
  }

  const level = computeLevel(points);
  const { error: profileError } = await supabase
    .from("habit_profiles")
    .update({
      points,
      level,
      current_streak: streak.current_streak,
      longest_streak: streak.longest_streak,
      last_activity_on: streak.last_activity_on,
    })
    .eq("user_id", userId);
  if (profileError) throw new HabitsError(profileError.message);

  const [{ count: challengesCompleted }, { count: goalsCompleted }, { data: earned }] =
    await Promise.all([
      supabase
        .from("user_challenges")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("status", "completed"),
      supabase
        .from("wellness_goals")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("status", "completed"),
      supabase
        .from("user_achievements")
        .select("achievement_id, achievements(code)")
        .eq("user_id", userId),
    ]);

  const { data: defs } = await supabase
    .from("achievements")
    .select("id, code, title, description, threshold_type, threshold_value, points_bonus");

  const already = new Set<string>();
  for (const row of earned ?? []) {
    const code = (row as { achievements?: { code?: string } | null }).achievements
      ?.code;
    if (code) already.add(code);
  }

  const newly = selectNewlyEarnedAchievements(
    (defs ?? []).map((d) => ({
      code: d.code,
      threshold_type: d.threshold_type as
        | "challenges_completed"
        | "streak_days"
        | "points_total"
        | "goals_completed"
        | "reminders_honored",
      threshold_value: d.threshold_value,
      points_bonus: d.points_bonus,
    })),
    {
      challenges_completed:
        (challengesCompleted ?? 0) + (countersExtra?.challenges_completed ?? 0),
      streak_days: streak.current_streak,
      points_total: points,
      goals_completed:
        (goalsCompleted ?? 0) + (countersExtra?.goals_completed ?? 0),
      reminders_honored: countersExtra?.reminders_honored ?? 0,
    },
    already,
  );

  let bonus = 0;
  for (const achievement of newly) {
    const def = (defs ?? []).find((d) => d.code === achievement.code);
    if (!def) continue;
    const { error } = await supabase.from("user_achievements").insert({
      user_id: userId,
      achievement_id: def.id,
    });
    if (error && !error.message.includes("duplicate")) {
      throw new HabitsError(error.message);
    }
    if (achievement.points_bonus > 0) {
      await supabase.from("point_events").insert({
        user_id: userId,
        amount: achievement.points_bonus,
        reason: `achievement:${achievement.code}`,
        ref_type: "achievement",
        ref_id: def.id,
      });
      bonus += achievement.points_bonus;
    }
  }

  const finalPoints = points + bonus;
  const finalLevel = computeLevel(finalPoints);

  if (bonus > 0) {
    await supabase
      .from("habit_profiles")
      .update({
        points: finalPoints,
        level: finalLevel,
      })
      .eq("user_id", userId);
  }

  let newMilestones: Array<{
    code: string;
    title: string;
    celebration: string;
  }> = [];
  try {
    const { syncPracticeMilestones } = await import("@/lib/growth/award");
    newMilestones = await syncPracticeMilestones(userId, {
      level: finalLevel,
      current_streak: streak.current_streak,
      challenges_completed:
        (challengesCompleted ?? 0) + (countersExtra?.challenges_completed ?? 0),
    });
  } catch (milestoneError) {
    console.warn(
      "[growth-milestone] practice",
      milestoneError instanceof Error
        ? milestoneError.message
        : milestoneError,
    );
  }

  return {
    points: finalPoints,
    level: finalLevel,
    current_streak: streak.current_streak,
    longest_streak: streak.longest_streak,
    new_achievements: newly.map((a) => a.code),
    new_milestones: newMilestones,
  };
}

const CHALLENGE_DETAIL_COLUMNS =
  "id, slug, title, description, category, cadence, points_reward, is_active, source, completion_mode, verification_event, action_href, action_label, created_at";

export async function listCatalogChallenges() {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("challenges")
    .select(CHALLENGE_DETAIL_COLUMNS)
    .eq("is_active", true)
    .order("cadence")
    .order("title");
  if (error) throw new HabitsError(error.message);
  return data ?? [];
}

export async function listUserChallenges(userId: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("user_challenges")
    .select(
      `id, user_id, challenge_id, status, enrolled_at, completed_at, period_key, completion_source, journal_note, created_at, challenges(${CHALLENGE_DETAIL_COLUMNS})`,
    )
    .eq("user_id", userId)
    .order("enrolled_at", { ascending: false });
  if (error) throw new HabitsError(error.message);
  return data ?? [];
}

export async function enrollChallenge(userId: string, input: EnrollChallenge) {
  const supabase = createServiceSupabaseClient();
  const timezone = await getProfileTimezone(userId);
  const { data: challenge, error: challengeError } = await supabase
    .from("challenges")
    .select("id, cadence, is_active")
    .eq("id", input.challenge_id)
    .maybeSingle();
  if (challengeError || !challenge?.is_active) {
    throw new HabitsError("Challenge not found.");
  }
  const period_key = periodKeyForCadence(
    challenge.cadence as "daily" | "weekly" | "one_time",
    new Date(),
    timezone,
  );

  const { data, error } = await supabase
    .from("user_challenges")
    .upsert(
      {
        user_id: userId,
        challenge_id: challenge.id,
        status: "active",
        period_key,
        enrolled_at: new Date().toISOString(),
        completed_at: null,
      },
      { onConflict: "user_id,challenge_id,period_key" },
    )
    .select("id, challenge_id, status, period_key")
    .single();
  if (error || !data) {
    throw new HabitsError(error?.message || "Could not enroll in challenge.");
  }
  return data;
}

async function finalizeChallengeCompletion(input: {
  userId: string;
  userChallengeId: string;
  points: number;
  source: "verified_event" | "journal";
  journalNote?: string;
  reason: string;
}) {
  const supabase = createServiceSupabaseClient();
  const { error: updateError } = await supabase
    .from("user_challenges")
    .update({
      status: "completed",
      completed_at: new Date().toISOString(),
      completion_source: input.source,
      journal_note: input.journalNote ?? null,
    })
    .eq("id", input.userChallengeId)
    .eq("user_id", input.userId);
  if (updateError) throw new HabitsError(updateError.message);

  return recordActivityAndAwards(
    input.userId,
    [
      {
        amount: input.points,
        reason: input.reason,
        ref_type: "user_challenge",
        ref_id: input.userChallengeId,
      },
    ],
    { challenges_completed: 0 },
  );
}

/**
 * Honor-system complete is blocked for verified challenges.
 * Use completeJournalChallenge or creditMatchingChallenges instead.
 */
export async function completeChallenge(
  userId: string,
  input: CompleteChallenge,
) {
  const supabase = createServiceSupabaseClient();
  const { data: row, error } = await supabase
    .from("user_challenges")
    .select(
      "id, user_id, status, challenge_id, challenges(points_reward, title, completion_mode, action_href, action_label)",
    )
    .eq("id", input.user_challenge_id)
    .eq("user_id", userId)
    .maybeSingle();
  if (error || !row) throw new HabitsError("Challenge enrollment not found.");
  if (row.status === "completed") {
    return { already: true as const };
  }

  const challenge = row.challenges as {
    points_reward?: number;
    title?: string;
    completion_mode?: string;
    action_href?: string;
    action_label?: string;
  } | null;

  if ((challenge?.completion_mode ?? "verified_event") !== "journal") {
    throw new HabitsError(
      `This challenge completes automatically when you ${challenge?.action_label?.toLowerCase() || "do the linked action in the app"} — not by tapping Complete.`,
    );
  }

  throw new HabitsError(
    "Add a short practice note to complete this journal challenge.",
  );
}

export async function completeJournalChallenge(
  userId: string,
  input: CompleteJournalChallenge,
) {
  const supabase = createServiceSupabaseClient();
  const { data: row, error } = await supabase
    .from("user_challenges")
    .select(
      "id, user_id, status, challenge_id, challenges(points_reward, completion_mode)",
    )
    .eq("id", input.user_challenge_id)
    .eq("user_id", userId)
    .maybeSingle();
  if (error || !row) throw new HabitsError("Challenge enrollment not found.");
  if (row.status === "completed") {
    return { already: true as const };
  }

  const challenge = row.challenges as {
    points_reward?: number;
    completion_mode?: string;
  } | null;

  if (challenge?.completion_mode !== "journal") {
    throw new HabitsError(
      "This challenge is completed by a verified app action, not a note.",
    );
  }

  const points = Math.min(challenge.points_reward ?? 10, 15);
  const progress = await finalizeChallengeCompletion({
    userId,
    userChallengeId: row.id,
    points,
    source: "journal",
    journalNote: input.journal_note,
    reason: "challenge_journal",
  });

  return { already: false as const, progress };
}

export async function completeChallengeFromEvent(
  userId: string,
  userChallengeId: string,
) {
  const supabase = createServiceSupabaseClient();
  const { data: row, error } = await supabase
    .from("user_challenges")
    .select(
      "id, user_id, status, challenge_id, challenges(points_reward, completion_mode)",
    )
    .eq("id", userChallengeId)
    .eq("user_id", userId)
    .maybeSingle();
  if (error || !row) throw new HabitsError("Challenge enrollment not found.");
  if (row.status === "completed") {
    return { already: true as const };
  }

  const challenge = row.challenges as {
    points_reward?: number;
    completion_mode?: string;
  } | null;

  if (challenge?.completion_mode === "journal") {
    throw new HabitsError("Journal challenges cannot be event-credited.");
  }

  const points = challenge?.points_reward ?? 10;
  const progress = await finalizeChallengeCompletion({
    userId,
    userChallengeId: row.id,
    points,
    source: "verified_event",
    reason: "challenge_verified",
  });

  return { already: false as const, progress };
}

export async function createGoal(userId: string, input: CreateGoal) {
  const supabase = await createServerSupabaseClient();
  const timezone = await getProfileTimezone(userId);
  const period_key = periodKeyForCadence(
    input.frequency as "daily" | "weekly",
    new Date(),
    timezone,
  );
  const { data, error } = await supabase
    .from("wellness_goals")
    .insert({
      user_id: userId,
      title: input.title,
      target_count: input.target_count,
      frequency: input.frequency,
      category: input.category,
      status: "active",
      progress_count: 0,
      period_key,
    })
    .select(
      "id, title, target_count, frequency, category, status, progress_count, period_key, created_at",
    )
    .single();
  if (error || !data) {
    throw new HabitsError(error?.message || "Could not create goal.");
  }
  try {
    await creditMatchingChallenges(userId, "goal_created");
  } catch (creditError) {
    console.warn(
      "[habits-credit] goal_created",
      creditError instanceof Error ? creditError.message : creditError,
    );
  }
  return data;
}

export async function listGoals(userId: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("wellness_goals")
    .select(
      "id, title, target_count, frequency, category, status, progress_count, period_key, created_at, updated_at",
    )
    .eq("user_id", userId)
    .neq("status", "archived")
    .order("created_at", { ascending: false });
  if (error) throw new HabitsError(error.message);
  return data ?? [];
}

export async function checkInGoal(userId: string, goalId: string) {
  const supabase = createServiceSupabaseClient();
  const { data: goal, error } = await supabase
    .from("wellness_goals")
    .select(
      "id, user_id, title, target_count, progress_count, status, frequency",
    )
    .eq("id", goalId)
    .eq("user_id", userId)
    .maybeSingle();
  if (error || !goal) throw new HabitsError("Goal not found.");
  if (goal.status !== "active") {
    throw new HabitsError("Only active goals can be checked in.");
  }

  const nextCount = goal.progress_count + 1;
  const completed = nextCount >= goal.target_count;
  const { error: updateError } = await supabase
    .from("wellness_goals")
    .update({
      progress_count: nextCount,
      status: completed ? "completed" : "active",
    })
    .eq("id", goal.id);
  if (updateError) throw new HabitsError(updateError.message);

  const progress = await recordActivityAndAwards(
    userId,
    [
      {
        amount: completed ? 25 : 5,
        reason: completed ? "goal_complete" : "goal_check_in",
        ref_type: "wellness_goal",
        ref_id: goal.id,
      },
    ],
    { goals_completed: completed ? 0 : undefined },
  );

  return { completed, progress_count: nextCount, progress };
}

export async function createReminder(userId: string, input: CreateReminder) {
  const timezone = await getProfileTimezone(userId);
  const scheduled_at = localWallTimeToUtcIso(
    input.local_date,
    input.local_time,
    timezone,
  );
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("reminders")
    .insert({
      user_id: userId,
      title: input.title,
      reminder_type: input.reminder_type,
      scheduled_at,
      timezone_at_schedule: timezone,
      recurrence: input.recurrence,
      channel: input.channel,
      status: "pending",
      related_goal_id: input.related_goal_id ?? null,
    })
    .select(
      "id, title, reminder_type, scheduled_at, timezone_at_schedule, recurrence, status, channel, created_at",
    )
    .single();
  if (error || !data) {
    throw new HabitsError(error?.message || "Could not create reminder.");
  }
  try {
    await creditMatchingChallenges(userId, "reminder_created");
  } catch (creditError) {
    console.warn(
      "[habits-credit] reminder_created",
      creditError instanceof Error ? creditError.message : creditError,
    );
  }
  return data;
}

export async function listReminders(userId: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("reminders")
    .select(
      "id, title, reminder_type, scheduled_at, timezone_at_schedule, recurrence, status, channel, last_error, sent_at, created_at",
    )
    .eq("user_id", userId)
    .neq("status", "cancelled")
    .order("scheduled_at", { ascending: true });
  if (error) throw new HabitsError(error.message);
  return data ?? [];
}

export async function pauseReminder(userId: string, reminderId: string) {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("reminders")
    .update({ status: "paused" })
    .eq("id", reminderId)
    .eq("user_id", userId)
    .in("status", ["pending", "failed"]);
  if (error) throw new HabitsError(error.message);
}

export async function resumeReminder(userId: string, reminderId: string) {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("reminders")
    .update({ status: "pending", last_error: null })
    .eq("id", reminderId)
    .eq("user_id", userId)
    .eq("status", "paused");
  if (error) throw new HabitsError(error.message);
}

export async function cancelReminder(userId: string, reminderId: string) {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("reminders")
    .update({ status: "cancelled" })
    .eq("id", reminderId)
    .eq("user_id", userId);
  if (error) throw new HabitsError(error.message);
}

export async function completeRoutineItem(
  userId: string,
  routineItemId: string,
) {
  const timezone = await getProfileTimezone(userId);
  const completed_on = calendarDateInTimezone(new Date(), timezone);
  const supabase = createServiceSupabaseClient();

  const { data: item } = await supabase
    .from("grooming_routine_items")
    .select("id, user_id")
    .eq("id", routineItemId)
    .eq("user_id", userId)
    .maybeSingle();
  if (!item) throw new HabitsError("Routine step not found.");

  const { error } = await supabase.from("routine_completions").upsert(
    {
      user_id: userId,
      routine_item_id: routineItemId,
      completed_on,
      completed_at: new Date().toISOString(),
    },
    { onConflict: "user_id,routine_item_id,completed_on" },
  );
  if (error) throw new HabitsError(error.message);

  const progress = await recordActivityAndAwards(userId, [
    {
      amount: 5,
      reason: "routine_step",
      ref_type: "routine_item",
      ref_id: routineItemId,
    },
  ]);
  const credited = await creditMatchingChallenges(
    userId,
    "grooming_routine_step",
  );
  return { ...progress, credited };
}

export async function setLeaderboardOptIn(userId: string, optIn: boolean) {
  await ensureHabitProfile(userId);
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("habit_profiles")
    .update({ leaderboard_opt_in: optIn })
    .eq("user_id", userId);
  if (error) throw new HabitsError(error.message);
}

export async function setGrowthFeatureOptIn(userId: string, optIn: boolean) {
  await ensureHabitProfile(userId);
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("habit_profiles")
    .update({ growth_feature_opt_in: optIn })
    .eq("user_id", userId);
  if (error) throw new HabitsError(error.message);

  if (!optIn) {
    const admin = createServiceSupabaseClient();
    await admin
      .from("featured_growth_stories")
      .update({ is_active: false })
      .eq("user_id", userId);
  }
}

export async function getLeaderboard(limit = 20) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.rpc("habits_leaderboard", {
    result_limit: limit,
  });
  if (error) throw new HabitsError(error.message);
  return data ?? [];
}

export async function getProgressSnapshot(userId: string) {
  const profile = await ensureHabitProfile(userId);
  const supabase = await createServerSupabaseClient();
  const [{ data: achievements }, { data: recentPoints }] = await Promise.all([
    supabase
      .from("user_achievements")
      .select(
        "id, earned_at, achievements(code, title, description, threshold_type, threshold_value)",
      )
      .eq("user_id", userId)
      .order("earned_at", { ascending: false }),
    supabase
      .from("point_events")
      .select("id, amount, reason, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(12),
  ]);

  return {
    profile,
    achievements: achievements ?? [],
    recentPoints: recentPoints ?? [],
  };
}

export async function getTodayDashboard(userId: string) {
  const timezone = await getProfileTimezone(userId);
  const now = new Date();
  const { start, end, dateKey } = todayBoundsUtc(now, timezone);
  const weekKey = periodKeyForCadence("weekly", now, timezone);
  const profile = await ensureHabitProfile(userId);
  const supabase = createServiceSupabaseClient();

  const [
    { data: dueReminders },
    { data: activeChallenges },
    { data: goals },
  ] = await Promise.all([
    supabase
      .from("reminders")
      .select(
        "id, title, reminder_type, scheduled_at, status, channel, recurrence",
      )
      .eq("user_id", userId)
      .in("status", ["pending", "failed"])
      .lte("scheduled_at", end.toISOString())
      .order("scheduled_at", { ascending: true })
      .limit(10),
    supabase
      .from("user_challenges")
      .select(
        "id, status, period_key, challenges(title, category, cadence, points_reward, completion_mode, verification_event, action_href, action_label)",
      )
      .eq("user_id", userId)
      .eq("status", "active")
      .in("period_key", [dateKey, weekKey, "once"])
      .order("enrolled_at", { ascending: false }),
    supabase
      .from("wellness_goals")
      .select(
        "id, title, target_count, progress_count, frequency, category, status",
      )
      .eq("user_id", userId)
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const overdueReminders = (dueReminders ?? []).filter(
    (r) => new Date(r.scheduled_at).getTime() < now.getTime(),
  );

  return {
    timezone,
    dateKey,
    profile,
    dueReminders: dueReminders ?? [],
    overdueReminders,
    activeChallenges: activeChallenges ?? [],
    goals: goals ?? [],
    startIso: start.toISOString(),
  };
}

export async function getHabitsHomeSignals(userId: string) {
  const dash = await getTodayDashboard(userId);
  return {
    overdueReminderCount: dash.overdueReminders.length,
    activeChallengeCount: dash.activeChallenges.length,
    currentStreak: dash.profile.current_streak,
    points: dash.profile.points,
    hasAnyActivity:
      Boolean(dash.profile.last_activity_on) ||
      dash.activeChallenges.length > 0,
  };
}

export async function listActiveCreditableChallenges(userId: string) {
  const supabase = createServiceSupabaseClient();
  const { data, error } = await supabase
    .from("user_challenges")
    .select(
      "id, challenge_id, status, challenges(slug, category, cadence, completion_mode, verification_event)",
    )
    .eq("user_id", userId)
    .eq("status", "active");
  if (error) throw new HabitsError(error.message);
  return (data ?? [])
    .map((row) => {
      const challenge = row.challenges as {
        slug?: string;
        category?: string;
        cadence?: string;
        completion_mode?: string;
        verification_event?: string | null;
      } | null;
      if (!challenge?.slug || !challenge.category) return null;
      return {
        userChallengeId: row.id,
        challengeId: row.challenge_id,
        slug: challenge.slug,
        category: challenge.category,
        cadence: challenge.cadence ?? "daily",
        completionMode: challenge.completion_mode ?? "verified_event",
        verificationEvent: challenge.verification_event ?? null,
      };
    })
    .filter((row): row is NonNullable<typeof row> => row != null);
}

/** Auto-complete active challenges that match a real module event. */
export async function creditMatchingChallenges(
  userId: string,
  event: HabitCreditEvent,
) {
  const active = await listActiveCreditableChallenges(userId);
  const matches = matchingChallengesForEvent(event, active);
  const completed: string[] = [];
  for (const match of matches) {
    const result = await completeChallengeFromEvent(
      userId,
      match.userChallengeId,
    );
    if (!result.already) completed.push(match.slug);
  }
  return { completed };
}

export async function countUnfinishedGroomingSteps(userId: string) {
  const supabase = createServiceSupabaseClient();
  const timezone = await getProfileTimezone(userId);
  const today = calendarDateInTimezone(new Date(), timezone);
  const [{ count: itemCount }, { count: doneCount }] = await Promise.all([
    supabase
      .from("grooming_routine_items")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId),
    supabase
      .from("routine_completions")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("completed_on", today),
  ]);
  return Math.max(0, (itemCount ?? 0) - (doneCount ?? 0));
}

const STARTER_CHALLENGE_SLUG = "daily-outfit-intentional";

/** Enroll the seed starter challenge when the user has no active enrollments. */
export async function ensureStarterChallengeEnrollment(userId: string) {
  const supabase = createServiceSupabaseClient();
  const { count, error: countError } = await supabase
    .from("user_challenges")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("status", "active");
  if (countError) throw new HabitsError(countError.message);
  if ((count ?? 0) > 0) return null;

  const { data: challenge, error } = await supabase
    .from("challenges")
    .select("id")
    .eq("slug", STARTER_CHALLENGE_SLUG)
    .eq("is_active", true)
    .maybeSingle();
  if (error) throw new HabitsError(error.message);
  if (!challenge) return null;

  return enrollChallenge(userId, { challenge_id: challenge.id });
}

export async function buildDailyPulse(input: {
  userId: string;
  plannedThisWeek: number;
  latestImprovement: string | null;
  latestLookImage: string | null;
  hasColorProfile: boolean;
}): Promise<PulseCandidate & { streak: number; overdueReminders: number }> {
  try {
    await ensureStarterChallengeEnrollment(input.userId);
  } catch (error) {
    console.warn(
      "[habits] starter challenge enroll failed",
      error instanceof Error ? error.message : error,
    );
  }
  const dash = await getTodayDashboard(input.userId);
  const unfinishedGroomingSteps = await countUnfinishedGroomingSteps(
    input.userId,
  );
  const hasColorChallengeThisWeek = dash.activeChallenges.some((row) => {
    const challenge = row.challenges as { category?: string } | null;
    return challenge?.category === "color";
  });
  const firstActive = dash.activeChallenges[0];
  const activeChallenge = firstActive
    ? {
        title:
          (firstActive.challenges as { title?: string } | null)?.title ||
          "Active challenge",
        userChallengeId: firstActive.id,
        category:
          (firstActive.challenges as { category?: string } | null)?.category ??
          null,
      }
    : null;

  const pulse = selectDailyPulse({
    overdueReminderCount: dash.overdueReminders.length,
    activeChallenge,
    plannedThisWeek: input.plannedThisWeek,
    unfinishedGroomingSteps,
    latestImprovement: input.latestImprovement,
    latestLookImage: input.latestLookImage,
    hasColorProfile: input.hasColorProfile,
    hasColorChallengeThisWeek,
  });

  return {
    ...pulse,
    streak: dash.profile.current_streak,
    overdueReminders: dash.overdueReminders.length,
  };
}

function isPrerenderAbortMessage(message: string) {
  return /prerendering|prerender is complete|aborted|AbortError/i.test(message);
}

export async function getPublicOptInLeaderboard(limit = 8) {
  try {
    const supabase = createServiceSupabaseClient();
    const { data, error } = await supabase.rpc("habits_leaderboard", {
      result_limit: limit,
    });
    if (error) {
      if (!isPrerenderAbortMessage(error.message)) {
        console.warn("[habits] leaderboard for marketing failed", error.message);
      }
      return [];
    }
    return (data ?? []).map((row) => ({
      displayName: row.display_name,
      points: row.points,
      level: row.level,
      currentStreak: row.current_streak,
      initials: (row.display_name || "S")
        .split(/\s+/)
        .map((part) => part[0] || "")
        .join("")
        .slice(0, 2)
        .toUpperCase(),
    }));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (!isPrerenderAbortMessage(message)) {
      console.warn("[habits] leaderboard for marketing failed", message);
    }
    return [];
  }
}

export { getProfileTimezone };
