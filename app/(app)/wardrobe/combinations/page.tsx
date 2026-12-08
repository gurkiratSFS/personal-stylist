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

export default async function WardrobeCombinationsPage() {
  await connection();
  const user = await requireUser();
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

      {!visionReady ? <WardrobeSetupRequired /> : null}

      <PracticeNudge
        title="Log wardrobe practice"
        body="Saving a new combination can complete an active wardrobe challenge automatically."
        href="/habits"
        ctaLabel="See today’s focus"
      />

      <GenerateCombinationsForm
        readyCount={readyItems.length}
        visionReady={visionReady}
      />

      <CombinationBuilder items={readyItems} visionReady={visionReady} />

      <section className="space-y-4">
        <h2 className="font-display text-2xl tracking-tight">Looks you saved</h2>
        <CombinationList combinations={combinations} visionReady={visionReady} />
      </section>
    </div>
  );
}
