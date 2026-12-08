export const HABIT_CATEGORIES = [
  { value: "style", label: "Style" },
  { value: "grooming", label: "Grooming" },
  { value: "wellness", label: "Wellness" },
  { value: "color", label: "Color" },
] as const;

export const CHALLENGE_CADENCES = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "one_time", label: "One-time" },
] as const;

export const USER_CHALLENGE_STATUSES = [
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
  { value: "skipped", label: "Skipped" },
] as const;

export const GOAL_FREQUENCIES = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
] as const;

export const GOAL_STATUSES = [
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
  { value: "paused", label: "Paused" },
  { value: "archived", label: "Archived" },
] as const;

export const REMINDER_TYPES = [
  { value: "style", label: "Style" },
  { value: "grooming", label: "Grooming" },
  { value: "wellness", label: "Wellness" },
  { value: "custom", label: "Custom" },
] as const;

export const REMINDER_RECURRENCES = [
  { value: "none", label: "Once" },
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
] as const;

export const REMINDER_STATUSES = [
  { value: "pending", label: "Pending" },
  { value: "sending", label: "Sending" },
  { value: "sent", label: "Sent" },
  { value: "failed", label: "Failed" },
  { value: "paused", label: "Paused" },
  { value: "cancelled", label: "Cancelled" },
] as const;

export const REMINDER_CHANNELS = [
  { value: "in_app", label: "In app" },
  { value: "email", label: "Email" },
  { value: "both", label: "In app + email" },
] as const;

/** Cumulative points required to reach each level (index = level). */
export const LEVEL_THRESHOLDS = [
  0, 0, 50, 120, 220, 350, 520, 740, 1000, 1350, 1800, 2400, 3100, 4000, 5200,
  6800,
] as const;

export function optionValues<T extends readonly { value: string }[]>(
  options: T,
): T[number]["value"][] {
  return options.map((option) => option.value);
}

export function labelFor(
  options: readonly { value: string; label: string }[],
  value: string | null | undefined,
) {
  if (!value) return null;
  return options.find((option) => option.value === value)?.label ?? value;
}

export function levelForPoints(points: number): number {
  let level = 1;
  for (let i = 2; i < LEVEL_THRESHOLDS.length; i += 1) {
    if (points >= LEVEL_THRESHOLDS[i]!) {
      level = i;
    } else {
      break;
    }
  }
  if (points >= LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1]!) {
    const extra =
      Math.floor(
        (points - LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1]!) / 1500,
      ) + 0;
    return Math.min(100, LEVEL_THRESHOLDS.length - 1 + extra);
  }
  return level;
}
