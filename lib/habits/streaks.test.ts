import { applyActivityToStreak } from "@/lib/habits/streaks";

describe("habits streaks", () => {
  it("starts a streak on first activity", () => {
    const next = applyActivityToStreak(
      { current_streak: 0, longest_streak: 0, last_activity_on: null },
      "2026-06-15",
    );
    expect(next).toMatchObject({
      current_streak: 1,
      longest_streak: 1,
      last_activity_on: "2026-06-15",
      streakIncremented: true,
    });
  });

  it("increments consecutive days", () => {
    const next = applyActivityToStreak(
      {
        current_streak: 2,
        longest_streak: 2,
        last_activity_on: "2026-06-14",
      },
      "2026-06-15",
    );
    expect(next.current_streak).toBe(3);
    expect(next.longest_streak).toBe(3);
  });

  it("resets after a gap", () => {
    const next = applyActivityToStreak(
      {
        current_streak: 5,
        longest_streak: 5,
        last_activity_on: "2026-06-10",
      },
      "2026-06-15",
    );
    expect(next.current_streak).toBe(1);
    expect(next.longest_streak).toBe(5);
  });

  it("ignores same-day repeats", () => {
    const next = applyActivityToStreak(
      {
        current_streak: 3,
        longest_streak: 4,
        last_activity_on: "2026-06-15",
      },
      "2026-06-15",
    );
    expect(next.streakIncremented).toBe(false);
    expect(next.current_streak).toBe(3);
  });
});
