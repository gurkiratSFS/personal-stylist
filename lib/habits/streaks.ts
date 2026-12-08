export type StreakState = {
  current_streak: number;
  longest_streak: number;
  last_activity_on: string | null;
};

export type StreakUpdate = StreakState & {
  streakIncremented: boolean;
};

function parseDateKey(key: string): number {
  const [y, m, d] = key.split("-").map(Number);
  return Date.UTC(y!, m! - 1, d!);
}

function dayDiff(a: string, b: string): number {
  return Math.round((parseDateKey(b) - parseDateKey(a)) / 86_400_000);
}

/**
 * Apply an activity on `activityOn` (YYYY-MM-DD in user timezone) to streak state.
 */
export function applyActivityToStreak(
  state: StreakState,
  activityOn: string,
): StreakUpdate {
  if (state.last_activity_on === activityOn) {
    return { ...state, streakIncremented: false };
  }

  let current = 1;
  if (state.last_activity_on) {
    const diff = dayDiff(state.last_activity_on, activityOn);
    if (diff === 1) {
      current = state.current_streak + 1;
    } else if (diff <= 0) {
      // Older or same day already handled; keep existing if older backfill
      return {
        current_streak: state.current_streak,
        longest_streak: state.longest_streak,
        last_activity_on: state.last_activity_on,
        streakIncremented: false,
      };
    }
  }

  const longest = Math.max(state.longest_streak, current);
  return {
    current_streak: current,
    longest_streak: longest,
    last_activity_on: activityOn,
    streakIncremented: true,
  };
}
