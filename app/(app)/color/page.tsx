import Link from "next/link";
import { connection } from "next/server";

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

export const metadata = { title: "Color" };
export const instant = false;

export default async function ColorOverviewPage() {
  await connection();
  const user = await requireUser();
  const profile = await getColorProfileForUser(user.id);

  if (!profile) {
    return (
      <div className="space-y-6">
        <div className="space-y-3">
          <p className="text-xs tracking-[0.18em] text-accent uppercase">Color</p>
          <h1 className="font-display text-4xl tracking-tight">
            Personal color analysis
          </h1>
          <p className="max-w-2xl text-muted-foreground">
            Estimate your clothing undertone and palette from a vault face photo
            or a new upload. Visible characteristics only — never medical or
            ethnicity labels.
          </p>
        </div>
        <Link href="/color/analyze" className={cn(buttonVariants())}>
          Start analysis
        </Link>
        <Link
          href="/color/explore"
          className={cn(buttonVariants({ variant: "outline" }), "ml-3")}
        >
          Explore palettes
        </Link>
      </div>
    );
  }

  const { effective } = profile;

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <p className="text-xs tracking-[0.18em] text-accent uppercase">Color</p>
        <h1 className="font-display text-4xl tracking-tight">Your palette</h1>
        <p className="max-w-2xl text-muted-foreground">
          Effective undertone:{" "}
          <span className="font-medium text-foreground">
            {labelFor(COLOR_UNDERTONES, effective.undertone)}
          </span>{" "}
          ({effective.undertoneSource}
          {effective.confidence ? ` · ${effective.confidence} confidence` : ""})
        </p>
        <p className="max-w-2xl text-muted-foreground">
          {undertoneDescription(effective.undertone)}
        </p>
        {effective.summary ? (
          <p className="max-w-2xl text-muted-foreground">{effective.summary}</p>
        ) : null}
      </div>

      <PaletteSwatches swatches={effective.palette} />

      <div className="flex flex-wrap gap-3">
        <Link href="/color/results" className={cn(buttonVariants())}>
          View results & corrections
        </Link>
        <Link
          href="/color/explore"
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          Explore occasions
        </Link>
        <Link
          href="/color/analyze"
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          Re-analyze
        </Link>
      </div>
    </div>
  );
}
