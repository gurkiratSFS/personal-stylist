import { connection } from "next/server";

import { checkInGoalAction, createGoalAction } from "@/app/habits/actions";
import { HabitsActionForm } from "@/components/habits/habits-action-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requireUser } from "@/lib/auth/session";
import {
  GOAL_FREQUENCIES,
  HABIT_CATEGORIES,
  labelFor,
} from "@/lib/habits/options";
import { listGoals } from "@/lib/habits/service";

export const metadata = { title: "Goals · Habits" };
export const instant = false;

export default async function HabitsGoalsPage() {
  await connection();
  const user = await requireUser();
  const goals = await listGoals(user.id);

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <p className="text-xs tracking-[0.18em] text-accent uppercase">Goals</p>
        <h1 className="font-display text-4xl tracking-tight">
          Personal practice goals
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Set a target you can check into. Copy stays practice-focused — not
          medical advice.
        </p>
      </header>

      <section className="rounded-[1.2rem] border border-border bg-card px-4 py-5">
        <h2 className="font-display text-2xl tracking-tight">New goal</h2>
        <HabitsActionForm
          action={createGoalAction}
          submitLabel="Create goal"
          className="mt-4 grid gap-3 sm:grid-cols-2"
        >
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              name="title"
              required
              maxLength={120}
              placeholder="Follow grooming tidy three times this week"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="target_count">Target count</Label>
            <Input
              id="target_count"
              name="target_count"
              type="number"
              min={1}
              max={100}
              defaultValue={3}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="frequency">Frequency</Label>
            <select
              id="frequency"
              name="frequency"
              className="flex h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
              defaultValue="weekly"
            >
              {GOAL_FREQUENCIES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="category">Category</Label>
            <select
              id="category"
              name="category"
              className="flex h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
              defaultValue="wellness"
            >
              {HABIT_CATEGORIES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </HabitsActionForm>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl tracking-tight">Your goals</h2>
        {goals.length === 0 ? (
          <p className="text-sm text-muted-foreground">No goals yet.</p>
        ) : (
          <ul className="space-y-3">
            {goals.map((goal) => (
              <li
                key={goal.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-[1rem] border border-border px-4 py-3"
              >
                <div>
                  <p className="font-medium">{goal.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {goal.progress_count}/{goal.target_count} ·{" "}
                    {labelFor(GOAL_FREQUENCIES, goal.frequency)} ·{" "}
                    {labelFor(HABIT_CATEGORIES, goal.category)} · {goal.status}
                  </p>
                </div>
                {goal.status === "active" ? (
                  <HabitsActionForm
                    action={checkInGoalAction}
                    submitLabel="Check in"
                  >
                    <input type="hidden" name="goal_id" value={goal.id} />
                  </HabitsActionForm>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
