import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function CtaBand({
  title,
  description,
  primaryHref = "/signup",
  primaryLabel = "Start free",
  secondaryHref = "/how-it-works",
  secondaryLabel = "See how it works",
}: {
  title: string;
  description: string;
  primaryHref?: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}) {
  return (
    <section className="py-20">
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 rounded-[1.75rem] bg-ink px-6 py-12 text-primary-foreground sm:px-10 md:flex-row md:items-center md:justify-between">
        <div className="max-w-xl space-y-3">
          <h2 className="font-display text-3xl tracking-tight">{title}</h2>
          <p className="text-white/70">{description}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href={primaryHref}
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-12 bg-white px-6 text-ink hover:bg-white/90",
            )}
          >
            {primaryLabel}
          </Link>
          <Link
            href={secondaryHref}
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-12 border-white/30 bg-transparent px-6 text-white hover:bg-white/10",
            )}
          >
            {secondaryLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
