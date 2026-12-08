import { levelForPoints } from "@/lib/habits/options";

export type AchievementDef = {
  code: string;
  threshold_type:
    | "challenges_completed"
    | "streak_days"
    | "points_total"
    | "goals_completed"
    | "reminders_honored";
  threshold_value: number;
  points_bonus: number;
};

export type ProgressCounters = {
  challenges_completed: number;
  streak_days: number;
  points_total: number;
  goals_completed: number;
  reminders_honored: number;
};

export function computeLevel(points: number): number {
  return levelForPoints(Math.max(0, points));
}

export function selectNewlyEarnedAchievements(
  defs: AchievementDef[],
  counters: ProgressCounters,
  alreadyEarnedCodes: Set<string>,
): AchievementDef[] {
  return defs.filter((def) => {
    if (alreadyEarnedCodes.has(def.code)) return false;
    const value = counters[def.threshold_type] ?? 0;
    return value >= def.threshold_value;
  });
}

export function sumPoints(
  current: number,
  awards: Array<{ amount: number }>,
): number {
  return awards.reduce((sum, award) => sum + award.amount, current);
}
