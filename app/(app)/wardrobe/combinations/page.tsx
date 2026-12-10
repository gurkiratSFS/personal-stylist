import Link from "next/link";
import { connection } from "next/server";

import { PracticeNudge } from "@/components/habits/practice-nudge";
import { CombinationBuilder } from "@/components/wardrobe/combination-builder";
import { CombinationList } from "@/components/wardrobe/combination-list";
import { GenerateCombinationsForm } from "@/components/wardrobe/generate-form";
import { WardrobeSetupRequired } from "@/components/wardrobe/setup-required";
import { buttonVariants } from "@/components/ui/button";
import { isVisionConfigured } from "@/lib/ai/vision/factory";
import { requireUser } from "@/lib/auth/session";
import { listCombinations, listWardrobeItems } from "@/lib/wardrobe/service";
import { cn } from "@/lib/utils";

export const metadata = { title: "Outfit combinations" };
export const instant = false;

export default async function WardrobeCombinationsPage({
  searchParams,
}: {
  searchParams: Promise<{ fromTrend?: string; trendTitle?: string }>;
}) {
  await connection();
  const user = await requireUser();
  const params = await searchParams;
  const fromTrend = params.fromTrend?.trim() || null;
  const trendTitle = params.trendTitle?.trim() || null;
  const visionReady = isVisionConfigured();
  const [items, combinations] = await Promise.all([
    listWardrobeItems(user.id),
    listCombinations(user.id),
  ]);
  const readyItems = items.filter((item) => item.status === "ready");

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl tracking-tight">Build looks</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Pick pieces you own, or let AI suggest a few. Saving a look dresses a
            mannequin in your tone and proportions, and that image follows the look
            onto the calendar.
          </p>
        </div>
        <Link
          href="/wardrobe/calendar"
          className={cn(buttonVariants({ variant: "outline" }), "shrink-0")}
        >
          Plan on calendar
        </Link>
      </div>

      {fromTrend ? (
        <section className="rounded-[1.3rem] border border-accent/30 bg-mist px-5 py-5">
          <p className="text-xs tracking-[0.16em] text-accent uppercase">
            Recreate from Discover
          </p>
          <p className="mt-2 font-display text-xl tracking-tight">
            {trendTitle || "Saved inspiration"}
          </p>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Build a combination from your closet that echoes this trend. AI
            recreate is not required — pick pieces that match the vibe, then save
            the look.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href={`/discover/${fromTrend}`}
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              Back to trend
            </Link>
            <Link
              href="/wardrobe/combinations"
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
            >
              Dismiss
            </Link>
          </div>
        </section>
      ) : null}

      {!visionReady ? <WardrobeSetupRequired /> : null}

      <GenerateCombinationsForm
        readyCount={readyItems.length}
        visionReady={visionReady}
      />

      <PracticeNudge
        title="Log wardrobe practice"
        body="Saving a new combination can complete an active wardrobe challenge automatically."
        href="/habits"
        ctaLabel="See today’s focus"
      />

      <CombinationBuilder items={readyItems} visionReady={visionReady} />

      <section className="space-y-4">
        <h2 className="font-display text-2xl tracking-tight">Looks you saved</h2>
        <CombinationList combinations={combinations} visionReady={visionReady} />
      </section>
    </div>
  );
}
