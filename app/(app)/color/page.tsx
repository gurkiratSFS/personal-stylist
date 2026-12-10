import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";

import { ColorSourcePhoto } from "@/components/color/color-source-photo";
import { ColorToolbar } from "@/components/color/color-toolbar";
import { PaletteSwatches } from "@/components/color/palette-swatches";
import { buttonVariants } from "@/components/ui/button";
import { isVisionConfigured } from "@/lib/ai/vision/factory";
import { requireUser } from "@/lib/auth/session";
import {
  COLOR_UNDERTONES,
  labelFor,
  undertoneDescription,
} from "@/lib/color/options";
import {
  getColorProfileForUser,
  listFacePhotosForColor,
} from "@/lib/color/service";
import { cn } from "@/lib/utils";

export const metadata = { title: "Color" };
export const instant = false;

export default async function ColorOverviewPage() {
  await connection();
  const user = await requireUser();
  const visionReady = isVisionConfigured();
  const [profile, photos] = await Promise.all([
    getColorProfileForUser(user.id),
    listFacePhotosForColor(user.id),
  ]);

  if (!profile) {
    return (
      <div className="space-y-6">
        <div className="space-y-3">
          <p className="text-xs tracking-[0.18em] text-accent uppercase">
            Your colors
          </p>
          <h1 className="font-display text-4xl tracking-tight">
            Colors that work on you
          </h1>
          <p className="max-w-2xl text-muted-foreground">
            A face photo estimates which clothing colors to wear often, which to
            use as a base, and which to keep as a small pop. Visible color only —
            never medical or ethnicity labels.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Suspense fallback={<div className="h-10 w-36 rounded-lg bg-mist" />}>
            <ColorToolbar
              visionReady={visionReady}
              photos={photos}
              hasProfile={false}
            />
          </Suspense>
          <Link
            href="/color/explore"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            Browse color ideas
          </Link>
        </div>
      </div>
    );
  }

  const { effective } = profile;
  const undertoneLabel =
    labelFor(COLOR_UNDERTONES, effective.undertone) ?? "your";

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          <ColorSourcePhoto
            src={profile.sourcePhotoUrl}
            undertoneLabel={undertoneLabel}
          />
          <div className="space-y-3">
            <p className="text-xs tracking-[0.18em] text-accent uppercase">
              Your colors
            </p>
            <h1 className="font-display text-4xl tracking-tight">
              {undertoneLabel} coloring
            </h1>
            <p className="max-w-2xl text-muted-foreground">
              {undertoneDescription(effective.undertone)}
            </p>
            <p className="max-w-2xl text-sm text-muted-foreground">
              {effective.undertoneSource === "override"
                ? "You confirmed this coloring."
                : "This is an estimate from your photo."}
              {effective.confidence
                ? ` Confidence is ${effective.confidence} — if a color feels wrong, adjust it.`
                : ""}
            </p>
            {effective.summary ? (
              <p className="max-w-2xl text-muted-foreground">{effective.summary}</p>
            ) : null}
          </div>
        </div>
        <Suspense fallback={<div className="h-10 w-40 rounded-lg bg-mist" />}>
          <ColorToolbar
            visionReady={visionReady}
            photos={photos}
            hasProfile
          />
        </Suspense>
      </div>

      <PaletteSwatches swatches={effective.palette} />

      <section className="grid gap-3 sm:grid-cols-3">
        <Link
          href="/color/explore"
          className="rounded-[1.2rem] border border-border bg-card px-4 py-4 transition-colors hover:border-accent/40"
        >
          <p className="text-xs tracking-[0.14em] text-accent uppercase">
            Don&apos;t miss
          </p>
          <p className="mt-2 font-display text-xl tracking-tight">Color ideas</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Occasion palettes and pairings for the clothes you already own.
          </p>
        </Link>
        <Link
          href="/color/results"
          className="rounded-[1.2rem] border border-border bg-card px-4 py-4 transition-colors hover:border-accent/40"
        >
          <p className="text-xs tracking-[0.14em] text-accent uppercase">
            Stay in control
          </p>
          <p className="mt-2 font-display text-xl tracking-tight">
            Adjust colors
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Override undertone or tips when the estimate feels off.
          </p>
        </Link>
        <Link
          href="/wardrobe/combinations"
          className="rounded-[1.2rem] border border-border bg-card px-4 py-4 transition-colors hover:border-accent/40"
        >
          <p className="text-xs tracking-[0.14em] text-accent uppercase">
            Use it
          </p>
          <p className="mt-2 font-display text-xl tracking-tight">
            Build a look
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Put this palette to work with pieces from your closet.
          </p>
        </Link>
      </section>
    </div>
  );
}
