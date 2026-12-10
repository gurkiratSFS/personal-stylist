import { analyzerTrendCopy, monthlyHighlightTemplates } from "@/lib/growth/copy";

describe("growth copy", () => {
  it("describes analyzer trends", () => {
    expect(analyzerTrendCopy(null, 7, 1)).toBeNull();
    expect(analyzerTrendCopy(6, 7.5, 4)).toMatch(/up from/i);
    expect(analyzerTrendCopy(8, 6.5, 4)).toMatch(/vs/i);
  });

  it("builds monthly highlights from stats", () => {
    const lines = monthlyHighlightTemplates({
      analysisCount: 2,
      wardrobeAdded: 3,
      pointsEarned: 40,
      challengesCompleted: 1,
      earlyAvgScore: 6,
      recentAvgScore: 7,
    });
    expect(lines.length).toBeGreaterThan(0);
    expect(lines.some((l) => /look/i.test(l))).toBe(true);
  });
});
