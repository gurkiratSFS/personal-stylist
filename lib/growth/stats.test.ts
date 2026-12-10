import {
  averageScores,
  compareScoreWindows,
  hasEnoughGrowthSignal,
  monthBoundsUtc,
  periodKeyFromDate,
  previousPeriodKey,
} from "@/lib/growth/stats";

describe("growth stats", () => {
  it("averages scores", () => {
    expect(averageScores([8, 6, 7])).toBeCloseTo(7);
    expect(averageScores([])).toBeNull();
  });

  it("compares early vs recent windows", () => {
    const result = compareScoreWindows([5, 5.5, 6, 7, 7.5, 8], 3);
    expect(result.sampleSize).toBe(6);
    expect(result.earlyAvg).toBeCloseTo(5.5);
    expect(result.recentAvg).toBeCloseTo(7.5);
  });

  it("gates empty growth stories", () => {
    expect(hasEnoughGrowthSignal(0, 1)).toBe(false);
    expect(hasEnoughGrowthSignal(1, 1)).toBe(true);
    expect(hasEnoughGrowthSignal(2, 0)).toBe(true);
  });

  it("builds period keys and month bounds", () => {
    expect(periodKeyFromDate(new Date(Date.UTC(2026, 2, 15)))).toBe("2026-03");
    const { start, end } = monthBoundsUtc("2026-03");
    expect(start.toISOString()).toBe("2026-03-01T00:00:00.000Z");
    expect(end.toISOString()).toBe("2026-04-01T00:00:00.000Z");
    expect(previousPeriodKey(new Date(Date.UTC(2026, 3, 1)))).toBe("2026-03");
  });
});
