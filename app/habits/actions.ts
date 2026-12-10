"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth/session";
import { toUserFacingHabitsError } from "@/lib/habits/errors";
import {
  checkInGoalSchema,
  completeChallengeSchema,
  completeJournalChallengeSchema,
  completeRoutineItemSchema,
  createGoalSchema,
  createReminderSchema,
  enrollChallengeSchema,
  leaderboardOptInSchema,
  reminderIdSchema,
} from "@/lib/habits/schemas";
import {
  cancelReminder,
  checkInGoal,
  completeChallenge,
  completeJournalChallenge,
  completeRoutineItem,
  createGoal,
  createReminder,
  enrollChallenge,
  pauseReminder,
  resumeReminder,
  setLeaderboardOptIn,
} from "@/lib/habits/service";
import {
  enqueueWeeklyChallenge,
  triggerHabitsJob,
} from "@/lib/habits/weekly-challenge";

export type HabitsActionState = {
  error: string | null;
  message: string | null;
};

function revalidateHabits() {
  revalidatePath("/habits");
  revalidatePath("/habits/challenges");
  revalidatePath("/habits/reminders");
  revalidatePath("/habits/goals");
  revalidatePath("/habits/growth");
  revalidatePath("/habits/progress");
  revalidatePath("/home");
}

export async function enrollChallengeAction(
  _prev: HabitsActionState,
  formData: FormData,
): Promise<HabitsActionState> {
  const user = await requireUser();
  const parsed = enrollChallengeSchema.safeParse({
    challenge_id: String(formData.get("challenge_id") ?? ""),
  });
  if (!parsed.success) {
    return { error: "Choose a valid challenge.", message: null };
  }
  try {
    await enrollChallenge(user.id, parsed.data);
    revalidateHabits();
    return { error: null, message: "Challenge enrolled. You’ve got this." };
  } catch (error) {
    return { error: toUserFacingHabitsError(error), message: null };
  }
}

export async function completeChallengeAction(
  _prev: HabitsActionState,
  formData: FormData,
): Promise<HabitsActionState> {
  const user = await requireUser();
  const parsed = completeChallengeSchema.safeParse({
    user_challenge_id: String(formData.get("user_challenge_id") ?? ""),
  });
  if (!parsed.success) {
    return { error: "Choose a valid enrollment.", message: null };
  }
  try {
    const result = await completeChallenge(user.id, parsed.data);
    revalidateHabits();
    if (result.already) {
      return { error: null, message: "Already completed for this period." };
    }
    return {
      error: null,
      message: "Challenge complete.",
    };
  } catch (error) {
    return { error: toUserFacingHabitsError(error), message: null };
  }
}

export async function completeJournalChallengeAction(
  _prev: HabitsActionState,
  formData: FormData,
): Promise<HabitsActionState> {
  const user = await requireUser();
  const parsed = completeJournalChallengeSchema.safeParse({
    user_challenge_id: String(formData.get("user_challenge_id") ?? ""),
    journal_note: String(formData.get("journal_note") ?? ""),
  });
  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ||
        "Add a short note to complete this practice.",
      message: null,
    };
  }
  try {
    const result = await completeJournalChallenge(user.id, parsed.data);
    revalidateHabits();
    if (result.already) {
      return { error: null, message: "Already completed for this period." };
    }
    return {
      error: null,
      message: "Journal practice logged.",
    };
  } catch (error) {
    return { error: toUserFacingHabitsError(error), message: null };
  }
}

export async function createGoalAction(
  _prev: HabitsActionState,
  formData: FormData,
): Promise<HabitsActionState> {
  const user = await requireUser();
  const parsed = createGoalSchema.safeParse({
    title: String(formData.get("title") ?? ""),
    target_count: formData.get("target_count") || 1,
    frequency: String(formData.get("frequency") ?? "daily"),
    category: String(formData.get("category") ?? "wellness"),
  });
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message || "Check the goal details.",
      message: null,
    };
  }
  try {
    await createGoal(user.id, parsed.data);
    revalidateHabits();
    return { error: null, message: "Goal saved." };
  } catch (error) {
    return { error: toUserFacingHabitsError(error), message: null };
  }
}

export async function checkInGoalAction(
  _prev: HabitsActionState,
  formData: FormData,
): Promise<HabitsActionState> {
  const user = await requireUser();
  const parsed = checkInGoalSchema.safeParse({
    goal_id: String(formData.get("goal_id") ?? ""),
  });
  if (!parsed.success) {
    return { error: "Choose a valid goal.", message: null };
  }
  try {
    const result = await checkInGoal(user.id, parsed.data.goal_id);
    revalidateHabits();
    return {
      error: null,
      message: result.completed
        ? "Goal complete — great practice."
        : "Check-in recorded.",
    };
  } catch (error) {
    return { error: toUserFacingHabitsError(error), message: null };
  }
}

export async function createReminderAction(
  _prev: HabitsActionState,
  formData: FormData,
): Promise<HabitsActionState> {
  const user = await requireUser();
  const parsed = createReminderSchema.safeParse({
    title: String(formData.get("title") ?? ""),
    reminder_type: String(formData.get("reminder_type") ?? "custom"),
    local_date: String(formData.get("local_date") ?? ""),
    local_time: String(formData.get("local_time") ?? ""),
    recurrence: String(formData.get("recurrence") ?? "none"),
    channel: String(formData.get("channel") ?? "both"),
    related_goal_id:
      String(formData.get("related_goal_id") ?? "").trim() || undefined,
  });
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message || "Check the reminder details.",
      message: null,
    };
  }
  try {
    await createReminder(user.id, parsed.data);
    revalidateHabits();
    return { error: null, message: "Reminder scheduled." };
  } catch (error) {
    return { error: toUserFacingHabitsError(error), message: null };
  }
}

export async function pauseReminderAction(
  _prev: HabitsActionState,
  formData: FormData,
): Promise<HabitsActionState> {
  const user = await requireUser();
  const parsed = reminderIdSchema.safeParse({
    reminder_id: String(formData.get("reminder_id") ?? ""),
  });
  if (!parsed.success) {
    return { error: "Choose a valid reminder.", message: null };
  }
  try {
    await pauseReminder(user.id, parsed.data.reminder_id);
    revalidateHabits();
    return { error: null, message: "Reminder paused." };
  } catch (error) {
    return { error: toUserFacingHabitsError(error), message: null };
  }
}

export async function resumeReminderAction(
  _prev: HabitsActionState,
  formData: FormData,
): Promise<HabitsActionState> {
  const user = await requireUser();
  const parsed = reminderIdSchema.safeParse({
    reminder_id: String(formData.get("reminder_id") ?? ""),
  });
  if (!parsed.success) {
    return { error: "Choose a valid reminder.", message: null };
  }
  try {
    await resumeReminder(user.id, parsed.data.reminder_id);
    revalidateHabits();
    return { error: null, message: "Reminder resumed." };
  } catch (error) {
    return { error: toUserFacingHabitsError(error), message: null };
  }
}

export async function cancelReminderAction(
  _prev: HabitsActionState,
  formData: FormData,
): Promise<HabitsActionState> {
  const user = await requireUser();
  const parsed = reminderIdSchema.safeParse({
    reminder_id: String(formData.get("reminder_id") ?? ""),
  });
  if (!parsed.success) {
    return { error: "Choose a valid reminder.", message: null };
  }
  try {
    await cancelReminder(user.id, parsed.data.reminder_id);
    revalidateHabits();
    return { error: null, message: "Reminder cancelled." };
  } catch (error) {
    return { error: toUserFacingHabitsError(error), message: null };
  }
}

export async function completeRoutineItemAction(
  _prev: HabitsActionState,
  formData: FormData,
): Promise<HabitsActionState> {
  const user = await requireUser();
  const parsed = completeRoutineItemSchema.safeParse({
    routine_item_id: String(formData.get("routine_item_id") ?? ""),
  });
  if (!parsed.success) {
    return { error: "Choose a valid routine step.", message: null };
  }
  try {
    await completeRoutineItem(user.id, parsed.data.routine_item_id);
    revalidateHabits();
    return { error: null, message: "Routine step checked off." };
  } catch (error) {
    return { error: toUserFacingHabitsError(error), message: null };
  }
}

export async function requestWeeklyChallengeAction(
  _prev: HabitsActionState,
  _formData: FormData,
): Promise<HabitsActionState> {
  const user = await requireUser();
  try {
    const { jobId } = await enqueueWeeklyChallenge(user.id);
    after(() => {
      void triggerHabitsJob(jobId);
    });
    revalidateHabits();
    return {
      error: null,
      message:
        "Personalized weekly challenge is generating — refresh Challenges in a moment.",
    };
  } catch (error) {
    return { error: toUserFacingHabitsError(error), message: null };
  }
}

export async function setLeaderboardOptInAction(
  _prev: HabitsActionState,
  formData: FormData,
): Promise<HabitsActionState> {
  const user = await requireUser();
  const raw = String(formData.get("leaderboard_opt_in") ?? "").toLowerCase();
  const parsed = leaderboardOptInSchema.safeParse({
    leaderboard_opt_in: raw === "on" || raw === "true" || raw === "1",
  });
  if (!parsed.success) {
    return { error: "Could not update leaderboard preference.", message: null };
  }
  try {
    await setLeaderboardOptIn(user.id, parsed.data.leaderboard_opt_in);
    revalidateHabits();
    return {
      error: null,
      message: parsed.data.leaderboard_opt_in
        ? "You’re on the practice board."
        : "You’re off the practice board.",
    };
  } catch (error) {
    return { error: toUserFacingHabitsError(error), message: null };
  }
}
