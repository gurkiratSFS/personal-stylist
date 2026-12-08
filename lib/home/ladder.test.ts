import {
  buildLadderChecklist,
  getNextLadderStep,
  hasHomeFoundation,
} from "@/lib/home/ladder";

const base = {
  essentialsComplete: true,
  analyses: 0,
  wardrobeItems: 0,
  hasColor: false,
  combinations: 0,
  plannedLooks: 0,
  groomingSessions: 0,
  habitsActivity: false,
};

describe("home ladder", () => {
  it("orders analyze before wardrobe before color", () => {
    const ids = buildLadderChecklist(base).map((item) => item.id);
    expect(ids.slice(0, 4)).toEqual([
      "essentials",
      "analyze",
      "wardrobe",
      "color",
    ]);
  });

  it("keeps CTA aligned with first incomplete required step", () => {
    expect(getNextLadderStep(base)).toEqual({
      href: "/analyze?new=1",
      label: "Analyze your first look",
    });
    expect(
      getNextLadderStep({ ...base, analyses: 1, wardrobeItems: 2 }),
    ).toEqual({
      href: "/wardrobe?new=1",
      label: "Add wardrobe pieces",
    });
    expect(
      getNextLadderStep({
        ...base,
        analyses: 1,
        wardrobeItems: 5,
        hasColor: true,
        combinations: 1,
      }),
    ).toEqual({
      href: "/wardrobe/calendar",
      label: "Plan a day this week",
    });
  });

  it("surfaces overdue reminders after required ladder steps", () => {
    expect(
      getNextLadderStep({
        ...base,
        analyses: 1,
        wardrobeItems: 5,
        hasColor: true,
        combinations: 1,
        plannedLooks: 1,
        overdueReminders: 2,
      }),
    ).toEqual({ href: "/habits", label: "Catch up on reminders" });
  });

  it("detects home foundation for slim layout", () => {
    expect(hasHomeFoundation({ analyses: 0, wardrobeItems: 0 })).toBe(false);
    expect(hasHomeFoundation({ analyses: 1, wardrobeItems: 0 })).toBe(false);
    expect(hasHomeFoundation({ analyses: 1, wardrobeItems: 1 })).toBe(true);
  });
});
