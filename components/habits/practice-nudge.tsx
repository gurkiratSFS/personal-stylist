"use client";

import Link from "next/link";
import { useState } from "react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PracticeNudge({
  title,
  body,
  href,
  ctaLabel = "Make it today’s practice",
}: {
  title: string;
  body: string;
  href: string;
  ctaLabel?: string;
}) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <div className="flex flex-col gap-3 rounded-[1.1rem] border border-accent/25 bg-mist px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-xs tracking-[0.16em] text-accent uppercase">
          Practice
        </p>
        <p className="mt-1 font-medium">{title}</p>
        <p className="text-sm text-muted-foreground">{body}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link href={href} className={cn(buttonVariants({ size: "sm" }))}>
          {ctaLabel}
        </Link>
        <button
          type="button"
          className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
          onClick={() => setDismissed(true)}
        >
          Not now
        </button>
      </div>
    </div>
  );
}
