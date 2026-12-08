import Link from "next/link";
import { connection } from "next/server";

import { completeRoutineItemAction } from "@/app/habits/actions";
import { HabitsActionForm } from "@/components/habits/habits-action-form";
import { PracticeNudge } from "@/components/habits/practice-nudge";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/session";
import {
  GROOMING_ROUTINE_CATEGORIES,
  labelFor,
} from "@/lib/grooming/options";
import { getLatestGroomingSession } from "@/lib/grooming/service";
import { cn } from "@/lib/utils";

export const metadata = { title: "Grooming routines" };
export const instant = false;

export default async function GroomingRoutinesPage() {
  await connection();
  const user = await requireUser();
  const detail = await getLatestGroomingSession(user.id);

  if (!detail || detail.routines.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="font-display text-3xl tracking-tight">No routines yet</h1>
        <p className="text-muted-foreground">
          Routines appear after a grooming analysis. Guidance only — never medical
          advice.
        </p>
        <Link href="/grooming?new=1" className={cn(buttonVariants())}>
          Start grooming analysis
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <p className="text-xs tracking-[0.18em] text-accent uppercase">Routines</p>
        <h1 className="font-display text-4xl tracking-tight">
          Care guidance from your latest session
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Check off steps to keep your practice rhythm. Guidance only — not a
          diagnosis or treatment plan.
        </p>
      </div>

      <PracticeNudge
        title="Log a care step"
        body="Checking off a step can complete an active grooming challenge automatically."
        href="/habits"
        ctaLabel="See today’s focus"
      />

      <div className="space-y-6">
        {detail.routines.map((routine) => (
          <section
            key={routine.id}
            className="rounded-[1.4rem] border border-border bg-card p-6"
          >
            <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
              {labelFor(GROOMING_ROUTINE_CATEGORIES, routine.category)}
            </p>
            <h2 className="mt-1 font-display text-2xl">{routine.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {routine.disclaimer}
            </p>
            <ol className="mt-4 space-y-3">
              {routine.items.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-start justify-between gap-3 text-sm"
                >
                  <div>
                    <span className="font-medium">{item.step_order}. </span>
                    {item.instruction}
                    {item.frequency ? (
                      <span className="text-muted-foreground">
                        {" "}
                        · {item.frequency}
                      </span>
                    ) : null}
                  </div>
                  <HabitsActionForm
                    action={completeRoutineItemAction}
                    submitLabel="Done today"
                    pendingLabel="Saving…"
                    variant="outline"
                  >
                    <input
                      type="hidden"
                      name="routine_item_id"
                      value={item.id}
                    />
                  </HabitsActionForm>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}
