import type { Metadata } from "next";
import Link from "next/link";

import { BrandLogo } from "@/components/brand/brand-logo";
import { buttonVariants } from "@/components/ui/button";
import { PRODUCT_NAME } from "@/lib/brand";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="relative flex min-h-svh flex-col overflow-hidden bg-background">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_10%,color-mix(in_oklch,var(--accent)_18%,transparent),transparent_50%),radial-gradient(ellipse_at_80%_90%,color-mix(in_oklch,var(--mist)_90%,transparent),transparent_45%),linear-gradient(160deg,var(--background),color-mix(in_oklch,var(--mist)_55%,var(--background)))]"
        aria-hidden
      />
      <div className="relative mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-16 sm:px-6">
        <BrandLogo variant="full" href="/" className="mb-10" />
        <p className="text-xs tracking-[0.22em] text-accent uppercase">404</p>
        <h1 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">
          This page isn’t in your wardrobe.
        </h1>
        <p className="mt-4 max-w-xl text-lg text-muted-foreground">
          The link may be outdated, or the look moved. {PRODUCT_NAME} still has
          your Style DNA — pick a place to continue.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/home" className={cn(buttonVariants({ size: "lg" }))}>
            Go home
          </Link>
          <Link
            href="/analyze"
            className={cn(buttonVariants({ size: "lg", variant: "outline" }))}
          >
            Analyze a look
          </Link>
        </div>
      </div>
    </main>
  );
}
