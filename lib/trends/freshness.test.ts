import { freshnessLabel, freshnessRank } from "@/lib/trends/freshness";

describe("trend freshness", () => {
  const now = new Date("2026-06-15T12:00:00.000Z");

  it("labels fresh under 7 days", () => {
    expect(freshnessLabel("2026-06-14T00:00:00.000Z", now)).toBe("fresh");
  });

  it("labels recent under 30 days", () => {
    expect(freshnessLabel("2026-05-20T00:00:00.000Z", now)).toBe("recent");
  });

  it("labels older past 30 days", () => {
    expect(freshnessLabel("2026-01-01T00:00:00.000Z", now)).toBe("older");
  });

  it("ranks fresh highest", () => {
    expect(freshnessRank("fresh")).toBeGreaterThan(freshnessRank("recent"));
    expect(freshnessRank("recent")).toBeGreaterThan(freshnessRank("older"));
  });
});
