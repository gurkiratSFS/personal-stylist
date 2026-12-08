import { selectDailyPulse } from "@/lib/habits/pulse";

const base = {
  overdueReminderCount: 0,
  activeChallenge: null,
  plannedThisWeek: 2,
  unfinishedGroomingSteps: 0,
  latestImprovement: null,
  latestLookImage: null,
  hasColorProfile: false,
  hasColorChallengeThisWeek: false,
};

describe("selectDailyPulse", () => {
  it("prioritizes overdue reminders", () => {
    const pulse = selectDailyPulse({ ...base, overdueReminderCount: 2 });
    expect(pulse.kind).toBe("overdue_reminder");
  });

  it("then active challenge", () => {
    const pulse = selectDailyPulse({
      ...base,
      activeChallenge: {
        title: "Wear with intention",
        userChallengeId: "uc-1",
        category: "style",
      },
    });
    expect(pulse.kind).toBe("active_challenge");
    expect(pulse.href).toContain("/wardrobe");
  });

  it("then calendar gap", () => {
    const pulse = selectDailyPulse({ ...base, plannedThisWeek: 0 });
    expect(pulse.kind).toBe("calendar_gap");
  });

  it("falls back to challenges", () => {
    const pulse = selectDailyPulse(base);
    expect(pulse.kind).toBe("fallback_challenge");
  });
});
