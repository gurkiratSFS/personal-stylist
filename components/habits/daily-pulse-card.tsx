import Image from "next/image";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import type { PulseCandidate } from "@/lib/habits/pulse";
import { cn } from "@/lib/utils";

export function DailyPulseCard({
  pulse,
  streak,
  overdueReminders,
  compact = false,
}: {
  pulse: PulseCandidate;
  streak: number;
  overdueReminders: number;
  compact?: boolean;
}) {
  return (
    <section
      className={cn(
        "overflow-hidden rounded-[1.4rem] border border-border bg-card",
        compact ? "" : "border-accent/25",
      )}
    >
      <div
        className={cn(
          "grid gap-0",
          pulse.imageSrc ? "md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]" : "",
        )}
      >
        <div className="space-y-4 px-5 py-5 sm:px-6 sm:py-6">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs tracking-[0.18em] text-accent uppercase">
              Today&apos;s focus
            </p>
            <span className="rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">
              {streak} day streak
            </span>
            {overdueReminders > 0 ? (
              <span className="rounded-full border border-accent/30 bg-mist px-2 py-0.5 text-xs text-accent">
                {overdueReminders} due
              </span>
            ) : null}
          </div>
          <div className="space-y-2">
            <h2
              className={cn(
                "font-display tracking-tight",
                compact ? "text-2xl" : "text-3xl sm:text-4xl",
              )}
            >
              {pulse.title}
            </h2>
            <p className="max-w-xl text-sm text-muted-foreground sm:text-base">
              {pulse.insight}
            </p>
          </div>
          <Link
            href={pulse.href}
            className={cn(buttonVariants({ size: "default" }), "w-fit")}
          >
            {pulse.ctaLabel}
          </Link>
        </div>
        {pulse.imageSrc ? (
          <div className="relative min-h-44 bg-mist md:min-h-full">
            <Image
              src={pulse.imageSrc}
              alt=""
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 40vw"
              unoptimized
            />
          </div>
        ) : (
          <div
            className="hidden min-h-44 bg-[radial-gradient(circle_at_30%_20%,color-mix(in_oklch,var(--accent)_28%,transparent),transparent_55%),linear-gradient(160deg,var(--mist),var(--card))] md:block"
            aria-hidden
          />
        )}
      </div>
    </section>
  );
}
