import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { getCachedPublicOptInLeaderboard } from "@/lib/habits/marketing-leaderboard";
import { PRACTICE_BOARD_EXAMPLES } from "@/lib/marketing/content";
import { cn } from "@/lib/utils";

export async function PracticeShowcase() {
  const live = await getCachedPublicOptInLeaderboard(6);
  const usingExamples = live.length === 0;
  const rows = usingExamples
    ? PRACTICE_BOARD_EXAMPLES.map((row) => ({
        displayName: row.displayName,
        points: row.points,
        level: row.level,
        currentStreak: row.currentStreak,
        initials: row.initials,
      }))
    : live;

  return (
    <section className="border-b border-border bg-mist/50 py-20">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <div className="space-y-5">
          <p className="text-xs tracking-[0.2em] text-accent uppercase">
            Daily practice
          </p>
          <h2 className="font-display text-3xl tracking-tight sm:text-4xl">
            Rhythm from real wardrobe, color, and grooming actions
          </h2>
          <p className="max-w-xl text-muted-foreground">
            Habits is not a separate chore app. Home surfaces one focus for the
            day; completing looks, plans, and care steps can advance practice
            automatically when a matching challenge is active.
          </p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>Today’s focus on Home — not five competing tabs.</li>
            <li>Soft prompts after analyze, wardrobe, color, and grooming.</li>
            <li>Opt-in board only — never private photos or silent tracking.</li>
          </ul>
          <Link href="/signup" className={cn(buttonVariants({ size: "lg" }))}>
            Start your practice
          </Link>
        </div>

        <div className="rounded-[1.4rem] border border-border bg-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs tracking-[0.16em] text-accent uppercase">
              Practice board
            </p>
            {usingExamples ? (
              <p className="text-xs text-muted-foreground">Example profiles</p>
            ) : (
              <p className="text-xs text-muted-foreground">Opt-in members</p>
            )}
          </div>
          <ol className="mt-4 space-y-3">
            {rows.map((row, index) => (
              <li
                key={`${row.displayName}-${index}`}
                className="flex items-center gap-3 rounded-[1rem] border border-border px-3 py-3"
              >
                <div
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-mist text-sm font-medium"
                  aria-hidden
                >
                  {row.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">
                    #{index + 1} {row.displayName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Level {row.level} · {row.currentStreak}-day streak
                  </p>
                </div>
                <p className="text-sm text-muted-foreground">{row.points} pts</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
