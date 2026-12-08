import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";

import { GroomingToolbar } from "@/components/grooming/grooming-toolbar";
import { buttonVariants } from "@/components/ui/button";
import { isVisionConfigured } from "@/lib/ai/vision/factory";
import { requireUser } from "@/lib/auth/session";
import { PREVIEW_SIMULATION_LABEL } from "@/lib/grooming/options";
import {
  getLatestGroomingSession,
  listFacePhotosForGrooming,
} from "@/lib/grooming/service";
import { cn } from "@/lib/utils";

export const metadata = { title: "Grooming" };
export const instant = false;

export default async function GroomingOverviewPage() {
  await connection();
  const user = await requireUser();
  const visionReady = isVisionConfigured();
  const [detail, photos] = await Promise.all([
    getLatestGroomingSession(user.id),
    listFacePhotosForGrooming(user.id),
  ]);

  if (!detail) {
    return (
      <div className="space-y-6">
        <div className="space-y-3">
          <p className="text-xs tracking-[0.18em] text-accent uppercase">
            Grooming studio
          </p>
          <h1 className="font-display text-4xl tracking-tight">
            Hair, beard, and care guidance
          </h1>
          <p className="max-w-2xl text-muted-foreground">
            Upload a clear face photo for barber-ready suggestions, routines, and
            a labeled simulation preview — never medical diagnoses.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Suspense fallback={<div className="h-10 w-44 rounded-lg bg-mist" />}>
            <GroomingToolbar
              visionReady={visionReady}
              photos={photos}
              hasSession={false}
            />
          </Suspense>
          <Link
            href="/grooming/routines"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            Browse routines
          </Link>
        </div>
        <section className="grid gap-3 sm:grid-cols-2">
          <Link
            href="/grooming/routines"
            className="rounded-[1.2rem] border border-border bg-card px-4 py-4 transition-colors hover:border-accent/40"
          >
            <p className="text-xs tracking-[0.14em] text-accent uppercase">
              Don&apos;t miss
            </p>
            <p className="mt-2 font-display text-xl tracking-tight">Routines</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Care steps appear after your first plan — styling only, not medical advice.
            </p>
          </Link>
          <Link
            href="/color?new=1"
            className="rounded-[1.2rem] border border-border bg-card px-4 py-4 transition-colors hover:border-accent/40"
          >
            <p className="text-xs tracking-[0.14em] text-accent uppercase">
              Pair with color
            </p>
            <p className="mt-2 font-display text-xl tracking-tight">
              Find my colors
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              The same face photo can unlock a clothing palette for outfits.
            </p>
          </Link>
        </section>
      </div>
    );
  }

  const heroPreview =
    detail.previews.find((p) => p.is_hero) ?? detail.previews[0] ?? null;
  const heroSuggestion =
    detail.suggestions.find((s) => s.is_hero_candidate) ??
    detail.suggestions[0] ??
    null;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3">
          <p className="text-xs tracking-[0.18em] text-accent uppercase">
            Grooming studio
          </p>
          <h1 className="font-display text-4xl tracking-tight">
            {heroSuggestion?.title || "Your latest grooming plan"}
          </h1>
          <p className="max-w-2xl text-muted-foreground">
            {detail.session.summary}
          </p>
        </div>
        <Suspense fallback={<div className="h-10 w-36 rounded-lg bg-mist" />}>
          <GroomingToolbar
            visionReady={visionReady}
            photos={photos}
            hasSession
          />
        </Suspense>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-3">
          <div className="relative mx-auto aspect-[3/4] max-h-[28rem] w-full max-w-sm overflow-hidden rounded-[1.4rem] border border-border bg-mist lg:mx-0">
            {heroPreview?.signedUrl ? (
              <Image
                src={heroPreview.signedUrl}
                alt="Grooming simulation preview"
                fill
                unoptimized
                className="object-cover"
              />
            ) : detail.session.sourceSignedUrl ? (
              <Image
                src={detail.session.sourceSignedUrl}
                alt="Source face photo"
                fill
                unoptimized
                className="object-cover"
              />
            ) : null}
          </div>
          {heroPreview ? (
            <p className="text-xs text-muted-foreground">
              {PREVIEW_SIMULATION_LABEL}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              Written guidance is ready. Open the full plan to generate
              simulation previews.
            </p>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-[1.3rem] border border-border bg-card p-5">
            <p className="text-xs tracking-[0.14em] text-accent uppercase">
              Barber card
            </p>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
              {Array.isArray(
                (detail.session.barber_card as { ask_for?: string[] })?.ask_for,
              )
                ? (
                    detail.session.barber_card as { ask_for: string[] }
                  ).ask_for.map((item) => <li key={item}>{item}</li>)
                : null}
            </ul>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Link
              href={`/grooming/results/${detail.session.id}`}
              className="rounded-[1.2rem] border border-border bg-card px-4 py-4 transition-colors hover:border-accent/40"
            >
              <p className="font-display text-xl tracking-tight">Full plan</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Suggestions, simulations, and the barber card in one place.
              </p>
            </Link>
            <Link
              href="/grooming/routines"
              className="rounded-[1.2rem] border border-border bg-card px-4 py-4 transition-colors hover:border-accent/40"
            >
              <p className="font-display text-xl tracking-tight">Routines</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Care steps that match this plan — styling only, not medical advice.
              </p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
