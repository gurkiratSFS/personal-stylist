import { connection } from "next/server";

import { setLeaderboardOptInAction } from "@/app/habits/actions";
import { HabitsActionForm } from "@/components/habits/habits-action-form";
import { requireUser } from "@/lib/auth/session";
import {
  getLeaderboard,
  getProgressSnapshot,
} from "@/lib/habits/service";

export const metadata = { title: "Progress · Habits" };
export const instant = false;

export default async function HabitsProgressPage() {
  await connection();
  const user = await requireUser();
  const [snapshot, board] = await Promise.all([
    getProgressSnapshot(user.id),
    getLeaderboard(20),
  ]);
  const { profile, achievements, recentPoints } = snapshot;

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <p className="text-xs tracking-[0.18em] text-accent uppercase">
          Progress
        </p>
        <h1 className="font-display text-4xl tracking-tight">
          Points, levels, and board
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          A practice log of your own habits. Leaderboard is opt-in and shows
          display name, level, and points only.
        </p>
      </header>

      <section className="grid gap-3 sm:grid-cols-4">
        <Stat label="Points" value={String(profile.points)} />
        <Stat label="Level" value={String(profile.level)} />
        <Stat label="Streak" value={String(profile.current_streak)} />
        <Stat label="Best streak" value={String(profile.longest_streak)} />
      </section>

      <section className="rounded-[1.2rem] border border-border bg-card px-4 py-5">
        <h2 className="font-display text-2xl tracking-tight">Leaderboard</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Opt in to appear. Opt out anytime.
        </p>
        <HabitsActionForm
          action={setLeaderboardOptInAction}
          submitLabel={
            profile.leaderboard_opt_in ? "Leave the board" : "Join the board"
          }
          className="mt-4"
          variant="outline"
        >
          <input
            type="hidden"
            name="leaderboard_opt_in"
            value={profile.leaderboard_opt_in ? "false" : "true"}
          />
        </HabitsActionForm>

        {board.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">
            No one is on the board yet.
          </p>
        ) : (
          <ol className="mt-4 space-y-2">
            {board.map((row, index) => (
              <li
                key={row.user_id}
                className="flex items-center justify-between rounded-[0.9rem] border border-border px-3 py-2 text-sm"
              >
                <span>
                  #{index + 1} {row.display_name}
                  {row.user_id === user.id ? " (you)" : ""}
                </span>
                <span className="text-muted-foreground">
                  L{row.level} · {row.points} pts · {row.current_streak} day
                  streak
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl tracking-tight">Achievements</h2>
        {achievements.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Complete challenges and check in to unlock achievements.
          </p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {achievements.map((row) => {
              const achievement = row.achievements as {
                title?: string;
                description?: string;
                code?: string;
              } | null;
              return (
                <li
                  key={row.id}
                  className="rounded-[1rem] border border-border px-4 py-3"
                >
                  <p className="font-medium">
                    {achievement?.title ?? "Achievement"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {achievement?.description}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {new Date(row.earned_at).toLocaleString()}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl tracking-tight">Recent points</h2>
        {recentPoints.length === 0 ? (
          <p className="text-sm text-muted-foreground">No point events yet.</p>
        ) : (
          <ul className="space-y-2">
            {recentPoints.map((event) => (
              <li
                key={event.id}
                className="flex justify-between rounded-[0.9rem] border border-border px-3 py-2 text-sm"
              >
                <span>{event.reason}</span>
                <span className="text-muted-foreground">
                  +{event.amount} ·{" "}
                  {new Date(event.created_at).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.2rem] border border-border bg-card px-4 py-4">
      <p className="text-xs tracking-[0.14em] text-accent uppercase">{label}</p>
      <p className="mt-2 font-display text-3xl tracking-tight">{value}</p>
    </div>
  );
}
