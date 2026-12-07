import Link from "next/link";
import { connection } from "next/server";

import { ColorCorrectionForm } from "@/components/color/color-correction-form";
import { PaletteSwatches } from "@/components/color/palette-swatches";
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
          <p className="text-xs tracking-[0.18em] text-accent uppercase">Results</p>
          <h1 className="font-display text-4xl tracking-tight">No profile yet</h1>
          <p className="max-w-2xl text-muted-foreground">
            Run an analysis first, or explore occasion palettes without one.
          </p>
        </div>
        <Link href="/color/analyze" className={cn(buttonVariants())}>
          Analyze
        </Link>
      </div>
    );
  }

  const { effective } = profile;
  const tips = Array.isArray(
    (profile.user_corrections as { clothing_tips?: unknown })?.clothing_tips,
  )
    ? ((profile.user_corrections as { clothing_tips: string[] }).clothing_tips)
    : [];

  return (
    <div className="space-y-10">
      <div className="space-y-3">
        <p className="text-xs tracking-[0.18em] text-accent uppercase">Results</p>
        <h1 className="font-display text-4xl tracking-tight">
          {labelFor(COLOR_UNDERTONES, effective.undertone)} undertone
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          {undertoneDescription(effective.undertone)}
        </p>
        <p className="text-sm text-muted-foreground">
          Source: {effective.undertoneSource} · Confidence: {effective.confidence}
        </p>
        {effective.summary ? (
          <p className="max-w-2xl text-muted-foreground">{effective.summary}</p>
        ) : null}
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
        <h2 className="font-display text-3xl tracking-tight">Corrections</h2>
        <p className="max-w-2xl text-muted-foreground">
          Override the estimate anytime. Later modules read your effective
          undertone and palette.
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
