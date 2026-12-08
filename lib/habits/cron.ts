import { sendReminderEmail, isSmtpConfigured } from "@/lib/email/smtp";
import { HabitsError } from "@/lib/habits/errors";
import { nextOccurrenceUtc } from "@/lib/habits/scheduling";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";

const BATCH_SIZE = 25;

export type CronDispatchResult = {
  claimed: number;
  sent: number;
  failed: number;
  skippedEmail: number;
};

async function resolveUserEmail(userId: string): Promise<string | null> {
  const supabase = createServiceSupabaseClient();
  const { data, error } = await supabase.auth.admin.getUserById(userId);
  if (error || !data.user?.email) return null;
  return data.user.email;
}

/**
 * Claim due reminders, send email when channel allows, mark sent/failed,
 * and enqueue next occurrence for recurring reminders.
 */
export async function dispatchDueReminders(
  now = new Date(),
): Promise<CronDispatchResult> {
  const supabase = createServiceSupabaseClient();
  const smtpReady = isSmtpConfigured();

  const { data: due, error } = await supabase
    .from("reminders")
    .select(
      "id, user_id, title, reminder_type, scheduled_at, timezone_at_schedule, recurrence, status, channel",
    )
    .eq("status", "pending")
    .lte("scheduled_at", now.toISOString())
    .order("scheduled_at", { ascending: true })
    .limit(BATCH_SIZE);

  if (error) throw new HabitsError(error.message);

  let claimed = 0;
  let sent = 0;
  let failed = 0;
  let skippedEmail = 0;

  for (const reminder of due ?? []) {
    const { data: claimedRow, error: claimError } = await supabase
      .from("reminders")
      .update({ status: "sending", last_error: null })
      .eq("id", reminder.id)
      .eq("status", "pending")
      .select("id")
      .maybeSingle();

    if (claimError || !claimedRow) continue;
    claimed += 1;

    const wantsEmail =
      reminder.channel === "email" || reminder.channel === "both";

    try {
      if (wantsEmail) {
        if (!smtpReady) {
          skippedEmail += 1;
          console.warn(
            `[habits-cron] SMTP unset; marking reminder ${reminder.id} in-app only.`,
          );
        } else {
          const email = await resolveUserEmail(reminder.user_id);
          if (!email) {
            throw new HabitsError("User email not available.");
          }
          const result = await sendReminderEmail({
            to: email,
            title: reminder.title,
            scheduledAtIso: reminder.scheduled_at,
            reminderType: reminder.reminder_type,
          });
          if (!result.sent) skippedEmail += 1;
        }
      }

      const { error: sentError } = await supabase
        .from("reminders")
        .update({
          status: "sent",
          sent_at: now.toISOString(),
          last_error: null,
        })
        .eq("id", reminder.id);
      if (sentError) throw new HabitsError(sentError.message);
      sent += 1;

      const recurrence = reminder.recurrence as "none" | "daily" | "weekly";
      if (recurrence !== "none") {
        const next = nextOccurrenceUtc(
          new Date(reminder.scheduled_at),
          recurrence,
          reminder.timezone_at_schedule || "UTC",
        );
        if (next) {
          await supabase.from("reminders").insert({
            user_id: reminder.user_id,
            title: reminder.title,
            reminder_type: reminder.reminder_type,
            scheduled_at: next.toISOString(),
            timezone_at_schedule: reminder.timezone_at_schedule,
            recurrence: reminder.recurrence,
            channel: reminder.channel,
            status: "pending",
          });
        }
      }
    } catch (err) {
      failed += 1;
      const message =
        err instanceof Error ? err.message.slice(0, 400) : "Send failed";
      await supabase
        .from("reminders")
        .update({ status: "failed", last_error: message })
        .eq("id", reminder.id);
    }
  }

  return { claimed, sent, failed, skippedEmail };
}
