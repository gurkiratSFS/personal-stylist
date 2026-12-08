import {
  computeLevel,
  selectNewlyEarnedAchievements,
  sumPoints,
} from "@/lib/habits/points";

describe("habits points", () => {
  it("maps points to levels", () => {
    expect(computeLevel(0)).toBe(1);
    expect(computeLevel(50)).toBe(2);
    expect(computeLevel(120)).toBe(3);
  });

  it("sums awards", () => {
    expect(sumPoints(10, [{ amount: 15 }, { amount: 5 }])).toBe(30);
  });

  it("selects newly earned achievements", () => {
    const earned = selectNewlyEarnedAchievements(
      [
        {
          code: "first_challenge",
          threshold_type: "challenges_completed",
          threshold_value: 1,
          points_bonus: 10,
        },
        {
          code: "points_100",
          threshold_type: "points_total",
          threshold_value: 100,
          points_bonus: 20,
        },
      ],
      {
        challenges_completed: 1,
        streak_days: 0,
        points_total: 40,
        goals_completed: 0,
        reminders_honored: 0,
      },
      new Set(),
    );
    expect(earned.map((a) => a.code)).toEqual(["first_challenge"]);
  });

  it("skips already earned codes", () => {
    const earned = selectNewlyEarnedAchievements(
      [
        {
          code: "first_challenge",
          threshold_type: "challenges_completed",
          threshold_value: 1,
          points_bonus: 10,
        },
      ],
      {
        challenges_completed: 3,
        streak_days: 0,
        points_total: 0,
        goals_completed: 0,
        reminders_honored: 0,
      },
      new Set(["first_challenge"]),
    );
    expect(earned).toHaveLength(0);
  });
});
