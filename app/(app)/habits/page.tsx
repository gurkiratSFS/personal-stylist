import Link from "next/link";
import { connection } from "next/server";

import { checkInGoalAction } from "@/app/habits/actions";
import { ChallengeCompletionControls } from "@/components/habits/challenge-completion-controls";
import { DailyPulseCard } from "@/components/habits/daily-pulse-card";
import { HabitsActionForm } from "@/components/habits/habits-action-form";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/session";
import {
  buildDailyPulse,
  getTodayDashboard,
} from "@/lib/habits/service";
import { getHomeInsights } from "@/lib/home/insights";
import { cn } from "@/lib/utils";

export const metadata = { title: "Habits" };
export const instant = false;

export default async function HabitsTodayPage() {
  await connection();
  const user = await requireUser();
  const [dash, insights] = await Promise.all([
    getTodayDashboard(user.id),
    getHomeInsights(user.id),
  ]);
  const pulse = await buildDailyPulse({
    userId: user.id,
    plannedThisWeek: insights.counts.plannedThisWeek,
    latestImprovement: insights.latestInsight?.improvement ?? null,
    latestLookImage: insights.latestInsight?.signedUrl ?? null,
    hasColorProfile: Boolean(insights.color),
  });

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <p className="text-xs tracking-[0.18em] text-accent uppercase">Habits</p>
        <h1 className="font-display text-4xl tracking-tight">Today</h1>
        <p className="max-w-2xl text-muted-foreground">
          One practice focus connected to your wardrobe, color, and grooming —
          not a separate chore list.
        </p>
        <div className="flex flex-wrap gap-2 text-sm">
          <Link href="/habits/challenges" className="underline">
            Challenges
          </Link>
          <span className="text-muted-foreground">·</span>
          <Link href="/habits/reminders" className="underline">
            Reminders
          </Link>
          <span className="text-muted-foreground">·</span>
          <Link href="/habits/goals" className="underline">
            Goals
          </Link>
          <span className="text-muted-foreground">·</span>
          <Link href="/habits/growth" className="underline">
            Growth
          </Link>
          <span className="text-muted-foreground">·</span>
          <Link href="/habits/progress" className="underline">
            Progress
          </Link>
        </div>
      </header>

      <DailyPulseCard
        pulse={pulse}
        streak={pulse.streak}
        overdueReminders={pulse.overdueReminders}
      />

      <section className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-display text-2xl tracking-tight">Due now</h2>
          <Link
            href="/habits/reminders"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            Manage reminders
          </Link>
        </div>
        {dash.dueReminders.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing due right now.</p>
        ) : (
          <ul className="space-y-2">
            {dash.dueReminders.map((reminder) => (
              <li
                key={reminder.id}
                className="rounded-[1rem] border border-border px-4 py-3"
              >
                <p className="font-medium">{reminder.title}</p>
                <p className="text-sm text-muted-foreground">
                  {new Date(reminder.scheduled_at).toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-display text-2xl tracking-tight">
            Active practice
          </h2>
          <Link
            href="/habits/challenges"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            Browse
          </Link>
        </div>
        {dash.activeChallenges.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No active challenge — enroll one or follow Today&apos;s focus.
          </p>
        ) : (
          <ul className="space-y-3">
            {dash.activeChallenges.map((row) => {
              const challenge = row.challenges as {
                title?: string;
                category?: string;
                points_reward?: number;
                completion_mode?: string;
                action_href?: string;
                action_label?: string;
              } | null;
              return (
                <li
                  key={row.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-[1rem] border border-border px-4 py-3"
                >
                  <div>
                    <p className="font-medium">
                      {challenge?.title ?? "Challenge"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {challenge?.category} · {challenge?.points_reward ?? 0} pts
                      ·{" "}
                      {challenge?.completion_mode === "journal"
                        ? "journal note"
                        : "verified in-app"}
                    </p>
                  </div>
                  <ChallengeCompletionControls
                    userChallengeId={row.id}
                    challenge={challenge}
                  />
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {dash.goals.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-display text-2xl tracking-tight">Goals</h2>
          <ul className="space-y-3">
            {dash.goals.slice(0, 3).map((goal) => (
              <li
                key={goal.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-[1rem] border border-border px-4 py-3"
              >
                <div>
                  <p className="font-medium">{goal.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {goal.progress_count}/{goal.target_count}
                  </p>
                </div>
                <HabitsActionForm
                  action={checkInGoalAction}
                  submitLabel="Check in"
                >
                  <input type="hidden" name="goal_id" value={goal.id} />
                </HabitsActionForm>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
