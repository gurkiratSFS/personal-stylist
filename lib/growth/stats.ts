/** Pure helpers for growth trends — unit-tested without Supabase. */

export function averageScores(scores: number[]): number | null {
  if (scores.length === 0) return null;
  const sum = scores.reduce((a, b) => a + b, 0);
  return sum / scores.length;
}

/**
 * Compare early vs recent windows. Scores should be chronological (oldest first).
 */
export function compareScoreWindows(
  chronologicalScores: number[],
  windowSize = 3,
): {
  earlyAvg: number | null;
  recentAvg: number | null;
  sampleSize: number;
} {
  const sampleSize = chronologicalScores.length;
  if (sampleSize === 0) {
    return { earlyAvg: null, recentAvg: null, sampleSize: 0 };
  }
  if (sampleSize === 1) {
    const only = chronologicalScores[0]!;
    return { earlyAvg: only, recentAvg: only, sampleSize: 1 };
  }
  const early = chronologicalScores.slice(0, Math.min(windowSize, sampleSize));
  const recent = chronologicalScores.slice(-Math.min(windowSize, sampleSize));
  return {
    earlyAvg: averageScores(early),
    recentAvg: averageScores(recent),
    sampleSize,
  };
}

export function hasEnoughGrowthSignal(milestoneCount: number, eventSignals: number): boolean {
  return milestoneCount + eventSignals >= 2;
}

export function periodKeyFromDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

/** Previous calendar month in UTC as YYYY-MM. */
export function previousPeriodKey(from = new Date()): string {
  const d = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() - 1, 1));
  return periodKeyFromDate(d);
}

export function monthBoundsUtc(periodKey: string): { start: Date; end: Date } {
  const [y, m] = periodKey.split("-").map(Number);
  if (!y || !m) throw new Error("Invalid period key");
  const start = new Date(Date.UTC(y, m - 1, 1, 0, 0, 0));
  const end = new Date(Date.UTC(y, m, 1, 0, 0, 0));
  return { start, end };
}
