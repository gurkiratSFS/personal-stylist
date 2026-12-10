import Link from "next/link";
import { connection } from "next/server";

import { ColorCorrectionForm } from "@/components/color/color-correction-form";
import { ColorSourcePhoto } from "@/components/color/color-source-photo";
import { PaletteSwatches } from "@/components/color/palette-swatches";
import { PracticeNudge } from "@/components/habits/practice-nudge";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/session";
import {
  COLOR_UNDERTONES,
  labelFor,
  undertoneDescription,
} from "@/lib/color/options";
import { getColorProfileForUser } from "@/lib/color/service";
import { cn } from "@/lib/utils";

export const metadata = { title: "Color results" };
export const instant = false;

export default async function ColorResultsPage() {
  await connection();
  const user = await requireUser();
  const profile = await getColorProfileForUser(user.id);

  if (!profile) {
    return (
      <div className="space-y-6">
        <div className="space-y-3">
          <p className="text-xs tracking-[0.18em] text-accent uppercase">Adjust colors</p>
          <h1 className="font-display text-4xl tracking-tight">No colors yet</h1>
          <p className="max-w-2xl text-muted-foreground">
            Run an analysis first, or explore occasion palettes without one.
          </p>
        </div>
        <Link href="/color?new=1" className={cn(buttonVariants())}>
          Find my colors
        </Link>
      </div>
    );
  }

  const { effective } = profile;
  const undertoneLabel =
    labelFor(COLOR_UNDERTONES, effective.undertone) ?? "your";
  const tips = Array.isArray(
    (profile.user_corrections as { clothing_tips?: unknown })?.clothing_tips,
  )
    ? ((profile.user_corrections as { clothing_tips: string[] }).clothing_tips)
    : [];

  return (
    <div className="space-y-10">
      <PracticeNudge
        title="Practice your palette this week"
        body="Wear one accent from your colors — or enroll a color challenge on Habits."
        href="/habits/challenges"
        ctaLabel="Browse color practice"
      />
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
        <ColorSourcePhoto
          src={profile.sourcePhotoUrl}
          undertoneLabel={undertoneLabel}
        />
        <div className="space-y-3">
          <p className="text-xs tracking-[0.18em] text-accent uppercase">Adjust colors</p>
          <h1 className="font-display text-4xl tracking-tight">
            {undertoneLabel} coloring
          </h1>
          <p className="max-w-2xl text-muted-foreground">
            {undertoneDescription(effective.undertone)}
          </p>
          <p className="text-sm text-muted-foreground">
            {effective.undertoneSource === "override"
              ? "Using the coloring you confirmed."
              : "Using the estimate from your photo."}
            {effective.confidence ? ` Confidence: ${effective.confidence}.` : ""}
          </p>
          {effective.summary ? (
            <p className="max-w-2xl text-muted-foreground">{effective.summary}</p>
          ) : null}
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="font-display text-3xl tracking-tight">Palette</h2>
        <PaletteSwatches swatches={effective.palette} />
      </section>

      {tips.length ? (
        <section className="space-y-3">
          <h2 className="font-display text-3xl tracking-tight">Clothing tips</h2>
          <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
            {tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="space-y-4">
        <h2 className="font-display text-3xl tracking-tight">Change what feels off</h2>
        <p className="max-w-2xl text-muted-foreground">
          If a group of colors doesn’t sound like you, switch the coloring here.
          Looks and color ideas will follow what you confirm.
        </p>
        <ColorCorrectionForm
          currentUndertone={effective.undertone}
          hasOverride={Boolean(profile.undertone_override)}
        />
      </section>

      <Link
        href="/color/explore"
        className={cn(buttonVariants({ variant: "outline" }))}
      >
        Explore occasion & garment ideas
      </Link>
    </div>
  );
}
