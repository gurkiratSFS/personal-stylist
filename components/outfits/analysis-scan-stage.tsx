"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

const SCAN_STEPS = [
  "Framing the silhouette",
  "Reading color balance",
  "Checking proportions",
  "Matching the occasion",
  "Scoring the overall look",
] as const;

export function AnalysisScanStage({
  imageSrc,
  status,
}: {
  imageSrc?: string | null;
  status: string;
}) {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStepIndex((current) => (current + 1) % SCAN_STEPS.length);
    }, 2200);
    return () => window.clearInterval(timer);
  }, []);

  const stepLabel = SCAN_STEPS[stepIndex];
  const statusLabel =
    status === "running"
      ? "Scanning"
      : status === "queued"
        ? "Queued"
        : status;

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-[1.3rem] border border-border bg-ink">
        <div className="relative aspect-[4/5] w-full sm:aspect-[5/6]">
          {imageSrc ? (
            imageSrc.startsWith("blob:") ? (
              // Local upload preview — plain img avoids Next image optimizer + blob quirks.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imageSrc}
                alt="Outfit being analyzed"
                className="absolute inset-0 size-full object-cover"
              />
            ) : (
              <Image
                src={imageSrc}
                alt="Outfit being analyzed"
                fill
                unoptimized
                className="object-cover"
                sizes="(max-width: 640px) 100vw, 40rem"
              />
            )
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,color-mix(in_oklch,var(--accent)_35%,transparent),transparent_55%),linear-gradient(160deg,oklch(0.28_0.03_230),oklch(0.18_0.02_230))]" />
          )}

          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink/35 via-transparent to-ink/55"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute inset-0 opacity-35 mix-blend-soft-light"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgb(255 255 255 / 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgb(255 255 255 / 0.08) 1px, transparent 1px)",
              backgroundSize: "28px 28px",
            }}
            aria-hidden
          />

          <div
            className="pointer-events-none absolute inset-x-5 top-5 bottom-5"
            aria-hidden
          >
            <span className="absolute top-0 left-0 h-7 w-7 border-t-2 border-l-2 border-accent/90" />
            <span className="absolute top-0 right-0 h-7 w-7 border-t-2 border-r-2 border-accent/90" />
            <span className="absolute bottom-0 left-0 h-7 w-7 border-b-2 border-l-2 border-accent/90" />
            <span className="absolute right-0 bottom-0 h-7 w-7 border-r-2 border-b-2 border-accent/90" />
          </div>

          <div
            className="pointer-events-none absolute inset-x-0 h-24 animate-outfit-scan"
            aria-hidden
          >
            <div className="absolute inset-x-0 top-0 h-px bg-accent shadow-[0_0_18px_color-mix(in_oklch,var(--accent)_75%,transparent)]" />
            <div className="absolute inset-x-0 top-0 h-full bg-gradient-to-b from-accent/35 via-accent/10 to-transparent" />
          </div>

          <div className="absolute inset-x-0 bottom-0 space-y-2 p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-white/20 bg-ink/55 px-2.5 py-1 text-[11px] tracking-[0.16em] text-white/90 uppercase backdrop-blur-sm">
                {statusLabel}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/15 px-2.5 py-1 text-[11px] text-white backdrop-blur-sm">
                <span className="size-1.5 animate-pulse rounded-full bg-accent" />
                Live pass
              </span>
            </div>
            <p className="font-display text-xl tracking-tight text-white sm:text-2xl">
              {stepLabel}
            </p>
            <p className="text-sm text-white/70">
              Stay for the preview, or close anytime — analysis keeps running.
            </p>
          </div>
        </div>
      </div>

      <div className="flex gap-1.5" aria-hidden>
        {SCAN_STEPS.map((step, index) => (
          <span
            key={step}
            className={cn(
              "h-1 flex-1 rounded-full transition-colors duration-500",
              index <= stepIndex ? "bg-accent" : "bg-border",
            )}
          />
        ))}
      </div>
    </div>
  );
}
