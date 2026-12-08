import { connection } from "next/server";

import {
  cancelReminderAction,
  createReminderAction,
  pauseReminderAction,
  resumeReminderAction,
} from "@/app/habits/actions";
import { HabitsActionForm } from "@/components/habits/habits-action-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requireUser } from "@/lib/auth/session";
import {
  REMINDER_CHANNELS,
  REMINDER_RECURRENCES,
  REMINDER_TYPES,
} from "@/lib/habits/options";
import { calendarDateInTimezone } from "@/lib/habits/scheduling";
import { getProfileTimezone, listReminders } from "@/lib/habits/service";

export const metadata = { title: "Reminders · Habits" };
export const instant = false;

export default async function HabitsRemindersPage() {
  await connection();
  const user = await requireUser();
  const [reminders, timezone] = await Promise.all([
    listReminders(user.id),
    getProfileTimezone(user.id),
  ]);
  const today = calendarDateInTimezone(new Date(), timezone);

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <p className="text-xs tracking-[0.18em] text-accent uppercase">
          Reminders
        </p>
        <h1 className="font-display text-4xl tracking-tight">
          Schedule practice nudges
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Times use your profile timezone ({timezone}), stored as UTC. Email
          delivery runs on the Vercel cron when SMTP is configured.
        </p>
      </header>

      <section className="rounded-[1.2rem] border border-border bg-card px-4 py-5">
        <h2 className="font-display text-2xl tracking-tight">New reminder</h2>
        <HabitsActionForm
          action={createReminderAction}
          submitLabel="Create reminder"
          pendingLabel="Scheduling…"
          className="mt-4 grid gap-3 sm:grid-cols-2"
        >
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              name="title"
              required
              maxLength={120}
              placeholder="Trim edges / outfit check"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="reminder_type">Type</Label>
            <select
              id="reminder_type"
              name="reminder_type"
              className="flex h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
              defaultValue="custom"
            >
              {REMINDER_TYPES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="channel">Channel</Label>
            <select
              id="channel"
              name="channel"
              className="flex h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
              defaultValue="both"
            >
              {REMINDER_CHANNELS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="local_date">Date</Label>
            <Input
              id="local_date"
              name="local_date"
              type="date"
              required
              defaultValue={today}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="local_time">Time</Label>
            <Input
              id="local_time"
              name="local_time"
              type="time"
              required
              defaultValue="09:00"
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="recurrence">Repeat</Label>
            <select
              id="recurrence"
              name="recurrence"
              className="flex h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
              defaultValue="none"
            >
              {REMINDER_RECURRENCES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </HabitsActionForm>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl tracking-tight">Scheduled</h2>
        {reminders.length === 0 ? (
          <p className="text-sm text-muted-foreground">No reminders yet.</p>
        ) : (
          <ul className="space-y-3">
            {reminders.map((reminder) => (
              <li
                key={reminder.id}
                className="rounded-[1rem] border border-border px-4 py-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{reminder.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {reminder.reminder_type} · {reminder.recurrence} ·{" "}
                      {reminder.channel} · {reminder.status}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(reminder.scheduled_at).toLocaleString()} (
                      {reminder.timezone_at_schedule})
                    </p>
                    {reminder.last_error ? (
                      <p className="mt-1 text-sm text-destructive">
                        {reminder.last_error}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {reminder.status === "pending" ||
                    reminder.status === "failed" ? (
                      <HabitsActionForm
                        action={pauseReminderAction}
                        submitLabel="Pause"
                        variant="outline"
                      >
                        <input
                          type="hidden"
                          name="reminder_id"
                          value={reminder.id}
                        />
                      </HabitsActionForm>
                    ) : null}
                    {reminder.status === "paused" ? (
                      <HabitsActionForm
                        action={resumeReminderAction}
                        submitLabel="Resume"
                        variant="outline"
                      >
                        <input
                          type="hidden"
                          name="reminder_id"
                          value={reminder.id}
                        />
                      </HabitsActionForm>
                    ) : null}
                    <HabitsActionForm
                      action={cancelReminderAction}
                      submitLabel="Cancel"
                      variant="ghost"
                    >
                      <input
                        type="hidden"
                        name="reminder_id"
                        value={reminder.id}
                      />
                    </HabitsActionForm>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
