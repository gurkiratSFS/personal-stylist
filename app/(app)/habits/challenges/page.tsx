import { connection } from "next/server";

import {
  enrollChallengeAction,
  requestWeeklyChallengeAction,
} from "@/app/habits/actions";
import { ChallengeCompletionControls } from "@/components/habits/challenge-completion-controls";
import { HabitsActionForm } from "@/components/habits/habits-action-form";
import { requireUser } from "@/lib/auth/session";
import {
  labelFor,
  HABIT_CATEGORIES,
  CHALLENGE_CADENCES,
} from "@/lib/habits/options";
import {
  listCatalogChallenges,
  listUserChallenges,
} from "@/lib/habits/service";

export const metadata = { title: "Challenges · Habits" };
export const instant = false;

export default async function HabitsChallengesPage() {
  await connection();
  const user = await requireUser();
  const [catalog, enrolled] = await Promise.all([
    listCatalogChallenges(),
    listUserChallenges(user.id),
  ]);

  const activeIds = new Set(
    enrolled.filter((e) => e.status === "active").map((e) => e.challenge_id),
  );

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <p className="text-xs tracking-[0.18em] text-accent uppercase">
          Challenges
        </p>
        <h1 className="font-display text-4xl tracking-tight">Practice catalog</h1>
        <p className="max-w-2xl text-muted-foreground">
          Most challenges complete when you do the real action in Analyze,
          Wardrobe, Color, or Grooming. Journal challenges need a short note —
          no free Complete button.
        </p>
        <HabitsActionForm
          action={requestWeeklyChallengeAction}
          submitLabel="Get personalized weekly challenge"
          pendingLabel="Starting…"
          variant="outline"
        />
      </header>

      <section className="space-y-3">
        <h2 className="font-display text-2xl tracking-tight">Your enrollments</h2>
        {enrolled.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Nothing enrolled yet. Pick a challenge below.
          </p>
        ) : (
          <ul className="space-y-3">
            {enrolled.map((row) => {
              const challenge = row.challenges as {
                title?: string;
                category?: string;
                cadence?: string;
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
                      {row.status} · {row.period_key} ·{" "}
                      {challenge?.points_reward ?? 0} pts ·{" "}
                      {challenge?.completion_mode === "journal"
                        ? "journal"
                        : "verified"}
                      {row.completion_source
                        ? ` · via ${row.completion_source}`
                        : ""}
                    </p>
                  </div>
                  {row.status === "active" ? (
                    <ChallengeCompletionControls
                      userChallengeId={row.id}
                      challenge={challenge}
                    />
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl tracking-tight">Catalog</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {catalog.map((challenge) => (
            <li
              key={challenge.id}
              className="rounded-[1.2rem] border border-border bg-card px-4 py-4"
            >
              <p className="text-xs tracking-[0.14em] text-accent uppercase">
                {labelFor(CHALLENGE_CADENCES, challenge.cadence)} ·{" "}
                {labelFor(HABIT_CATEGORIES, challenge.category)} ·{" "}
                {challenge.completion_mode === "journal"
                  ? "Journal note"
                  : "Verified action"}
              </p>
              <p className="mt-2 font-display text-xl tracking-tight">
                {challenge.title}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {challenge.description}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                {challenge.points_reward} pts
                {challenge.action_label
                  ? ` · ${challenge.action_label}`
                  : ""}
              </p>
              <div className="mt-3">
                {activeIds.has(challenge.id) ? (
                  <p className="text-sm text-muted-foreground">Enrolled</p>
                ) : (
                  <HabitsActionForm
                    action={enrollChallengeAction}
                    submitLabel="Enroll"
                    variant="outline"
                  >
                    <input
                      type="hidden"
                      name="challenge_id"
                      value={challenge.id}
                    />
                  </HabitsActionForm>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
