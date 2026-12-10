import Link from "next/link";
import { connection } from "next/server";

import {
  setGrowthFeatureOptInAction,
  submitFeatureRequestAction,
} from "@/app/growth/actions";
import { ShareCardButton } from "@/components/growth/share-card-button";
import { HabitsActionForm } from "@/components/habits/habits-action-form";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/session";
import {
  getGrowthStory,
  growthHeadline,
  growthSupporting,
} from "@/lib/growth/aggregate";
import { cn } from "@/lib/utils";

export const metadata = { title: "Growth · Habits" };
export const instant = false;

export default async function HabitsGrowthPage() {
  await connection();
  const user = await requireUser();
  const story = await getGrowthStory(user.id);

  const sharePayload = {
    title: growthHeadline(story),
    subtitle: growthSupporting(story),
    stats: [
      { label: "Level", value: String(story.practice.level) },
      { label: "Streak", value: String(story.practice.currentStreak) },
      { label: "Wardrobe", value: String(story.wardrobeCount) },
      { label: "Analyses", value: String(story.analysisCount) },
    ],
  };

  return (
    <div className="space-y-10">
      <header className="space-y-3">
        <p className="text-xs tracking-[0.18em] text-accent uppercase">Growth</p>
        <h1 className="font-display text-4xl tracking-tight">
          {growthHeadline(story)}
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          {growthSupporting(story)}
        </p>
      </header>

      {!story.hasEnoughSignal ? (
        <section className="rounded-[1.2rem] border border-dashed border-border bg-mist/40 px-5 py-8">
          <h2 className="font-display text-2xl tracking-tight">
            Build a few signals first
          </h2>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Your walkthrough unlocks after a couple of real actions — so the
            story stays honest.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {story.nextSteps.map((step) => (
              <Link
                key={step.href}
                href={step.href}
                className={cn(buttonVariants())}
              >
                {step.label}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {story.latestWrap ? (
        <section className="rounded-[1.2rem] border border-border bg-card px-5 py-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs tracking-[0.18em] text-accent uppercase">
                Monthly wrap
              </p>
              <h2 className="mt-2 font-display text-2xl tracking-tight">
                {story.latestWrap.periodKey}
              </h2>
            </div>
            <Link
              href={`/habits/growth/wraps/${story.latestWrap.periodKey}`}
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              Open wrap
              {!story.latestWrap.viewedAt ? " · New" : ""}
            </Link>
          </div>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            {story.latestWrap.highlights.slice(0, 3).map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="grid gap-3 sm:grid-cols-4">
        <Stat label="Practice level" value={String(story.practice.level)} />
        <Stat label="Streak" value={String(story.practice.currentStreak)} />
        <Stat label="Wardrobe" value={String(story.wardrobeCount)} />
        <Stat label="Analyses" value={String(story.analysisCount)} />
      </section>

      {story.analyzerTrend.copy ? (
        <section className="rounded-[1.2rem] border border-border px-5 py-5">
          <h2 className="font-display text-2xl tracking-tight">Look reports</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {story.analyzerTrend.copy}
          </p>
        </section>
      ) : null}

      <section className="space-y-4">
        <h2 className="font-display text-2xl tracking-tight">Your journey</h2>
        {story.milestones.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Milestones will land here as you analyze, file pieces, and practice.
          </p>
        ) : (
          <ol className="relative space-y-0 border-l border-border pl-6">
            {story.milestones.map((item) => (
              <li key={`${item.code}-${item.earnedAt}`} className="relative pb-8">
                <span className="absolute top-1.5 -left-[1.66rem] size-2.5 rounded-full bg-accent" />
                <p className="text-xs text-muted-foreground">
                  {new Date(item.earnedAt).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
                <h3 className="mt-1 font-display text-xl tracking-tight">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {item.description}
                </p>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="space-y-4 rounded-[1.2rem] border border-border bg-card px-5 py-6">
        <h2 className="font-display text-2xl tracking-tight">Share & feature</h2>
        <p className="text-sm text-muted-foreground">
          Share cards show abstract practice stats only — never private photos.
          Public featuring is a separate opt-in and requires review.
        </p>
        <ShareCardButton kind="growth_snapshot" payload={sharePayload} />

        <HabitsActionForm
          action={setGrowthFeatureOptInAction}
          submitLabel={
            story.practice.growthFeatureOptIn
              ? "Turn off public featuring"
              : "Allow public featuring requests"
          }
          variant="outline"
        >
          <input
            type="hidden"
            name="growth_feature_opt_in"
            value={story.practice.growthFeatureOptIn ? "false" : "true"}
          />
        </HabitsActionForm>

        {story.practice.growthFeatureOptIn ? (
          <HabitsActionForm
            action={submitFeatureRequestAction}
            submitLabel="Submit a story for review"
          >
            <label className="block space-y-2 text-sm">
              <span className="text-muted-foreground">
                Short practice-focused blurb
              </span>
              <textarea
                name="blurb"
                rows={3}
                maxLength={280}
                required
                className="w-full rounded-xl border border-border bg-background px-3 py-2"
                placeholder="e.g. Locked my colors and rebuilt three weekday outfits from pieces I already own."
              />
            </label>
          </HabitsActionForm>
        ) : null}
      </section>

      <div className="flex flex-wrap gap-2">
        {story.nextSteps.map((step) => (
          <Link
            key={step.href}
            href={step.href}
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            {step.label}
          </Link>
        ))}
        <Link
          href="/habits/progress"
          className={cn(buttonVariants({ variant: "ghost" }))}
        >
          Points & board
        </Link>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1rem] border border-border px-4 py-3">
      <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
        {label}
      </p>
      <p className="mt-1 font-display text-2xl tracking-tight">{value}</p>
    </div>
  );
}
