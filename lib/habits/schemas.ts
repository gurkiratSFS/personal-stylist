import { z } from "zod";

import { assertNonDiagnosticCopy } from "@/lib/habits/errors";
import {
  GOAL_FREQUENCIES,
  HABIT_CATEGORIES,
  REMINDER_CHANNELS,
  REMINDER_RECURRENCES,
  REMINDER_TYPES,
  optionValues,
} from "@/lib/habits/options";

const category = z.enum(
  optionValues(HABIT_CATEGORIES) as [string, ...string[]],
);
const goalFrequency = z.enum(
  optionValues(GOAL_FREQUENCIES) as [string, ...string[]],
);
const reminderType = z.enum(
  optionValues(REMINDER_TYPES) as [string, ...string[]],
);
const recurrence = z.enum(
  optionValues(REMINDER_RECURRENCES) as [string, ...string[]],
);
const channel = z.enum(
  optionValues(REMINDER_CHANNELS) as [string, ...string[]],
);

const practiceText = (max: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(max)
    .superRefine((value, ctx) => {
      try {
        assertNonDiagnosticCopy(value);
      } catch (error) {
        ctx.addIssue({
          code: "custom",
          message:
            error instanceof Error
              ? error.message
              : "Keep copy practice-focused.",
        });
      }
    });

export const enrollChallengeSchema = z.object({
  challenge_id: z.uuid(),
});

export const completeChallengeSchema = z.object({
  user_challenge_id: z.uuid(),
});

/** Journal challenges require a short reflective note — no one-click points. */
export const completeJournalChallengeSchema = z.object({
  user_challenge_id: z.uuid(),
  journal_note: practiceText(400),
});

export const createGoalSchema = z.object({
  title: practiceText(120),
  target_count: z.coerce.number().int().min(1).max(100).default(1),
  frequency: goalFrequency.default("daily"),
  category: category.default("wellness"),
});

export const checkInGoalSchema = z.object({
  goal_id: z.uuid(),
});

export const createReminderSchema = z.object({
  title: practiceText(120),
  reminder_type: reminderType.default("custom"),
  local_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  local_time: z.string().regex(/^\d{2}:\d{2}$/),
  recurrence: recurrence.default("none"),
  channel: channel.default("both"),
  related_goal_id: z.uuid().optional(),
});

export const reminderIdSchema = z.object({
  reminder_id: z.uuid(),
});

export const completeRoutineItemSchema = z.object({
  routine_item_id: z.uuid(),
});

export const leaderboardOptInSchema = z.object({
  leaderboard_opt_in: z.coerce.boolean(),
});

export const weeklyChallengeReportSchema = z.object({
  title: practiceText(100),
  description: practiceText(400),
  category: category,
  points_reward: z.coerce.number().int().min(10).max(100).default(40),
});

export type EnrollChallenge = z.infer<typeof enrollChallengeSchema>;
export type CompleteChallenge = z.infer<typeof completeChallengeSchema>;
export type CompleteJournalChallenge = z.infer<
  typeof completeJournalChallengeSchema
>;
export type CreateGoal = z.infer<typeof createGoalSchema>;
export type CreateReminder = z.infer<typeof createReminderSchema>;
export type WeeklyChallengeReport = z.infer<typeof weeklyChallengeReportSchema>;
