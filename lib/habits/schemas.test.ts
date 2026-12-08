import {
  createGoalSchema,
  createReminderSchema,
  enrollChallengeSchema,
} from "@/lib/habits/schemas";

describe("habits schemas", () => {
  it("accepts enroll challenge", () => {
    expect(
      enrollChallengeSchema.parse({
        challenge_id: "11111111-1111-4111-8111-111111111111",
      }),
    ).toMatchObject({
      challenge_id: "11111111-1111-4111-8111-111111111111",
    });
  });

  it("rejects diagnostic goal titles", () => {
    expect(() =>
      createGoalSchema.parse({
        title: "This treats your dermatitis overnight",
        target_count: 1,
        frequency: "daily",
        category: "wellness",
      }),
    ).toThrow(/practice-focused|medical|diagnos/i);
  });

  it("accepts reminder create payload", () => {
    expect(
      createReminderSchema.parse({
        title: "Trim edges",
        reminder_type: "grooming",
        local_date: "2026-06-15",
        local_time: "09:00",
        recurrence: "daily",
        channel: "both",
      }),
    ).toMatchObject({
      recurrence: "daily",
      channel: "both",
    });
  });
});
