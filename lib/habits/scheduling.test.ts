import {
  addCalendarDays,
  calendarDateInTimezone,
  isoWeekKey,
  localWallTimeToUtcIso,
  nextOccurrenceUtc,
  periodKeyForCadence,
  todayBoundsUtc,
} from "@/lib/habits/scheduling";

describe("habits scheduling", () => {
  it("converts local wall time in Asia/Kolkata to UTC", () => {
    const iso = localWallTimeToUtcIso("2026-06-15", "09:30", "Asia/Kolkata");
    expect(iso).toBe("2026-06-15T04:00:00.000Z");
  });

  it("computes today bounds in timezone", () => {
    const now = new Date("2026-06-15T10:00:00.000Z");
    const bounds = todayBoundsUtc(now, "UTC");
    expect(bounds.dateKey).toBe("2026-06-15");
    expect(bounds.start.toISOString()).toBe("2026-06-15T00:00:00.000Z");
    expect(bounds.end.toISOString()).toBe("2026-06-16T00:00:00.000Z");
  });

  it("adds calendar days", () => {
    expect(addCalendarDays("2026-12-31", 1)).toBe("2027-01-01");
  });

  it("builds period keys", () => {
    const now = new Date("2026-06-15T12:00:00.000Z");
    expect(periodKeyForCadence("daily", now, "UTC")).toBe("2026-06-15");
    expect(periodKeyForCadence("one_time", now, "UTC")).toBe("once");
    expect(isoWeekKey(now, "UTC")).toMatch(/^2026-W\d{2}$/);
  });

  it("schedules next daily occurrence", () => {
    const scheduled = new Date(
      localWallTimeToUtcIso("2026-06-15", "08:00", "UTC"),
    );
    const next = nextOccurrenceUtc(scheduled, "daily", "UTC");
    expect(next?.toISOString()).toBe("2026-06-16T08:00:00.000Z");
  });

  it("reads calendar date in timezone", () => {
    const date = new Date("2026-06-15T22:30:00.000Z");
    expect(calendarDateInTimezone(date, "UTC")).toBe("2026-06-15");
    expect(calendarDateInTimezone(date, "Asia/Kolkata")).toBe("2026-06-16");
  });
});
