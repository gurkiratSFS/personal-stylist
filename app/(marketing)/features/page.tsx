import Image from "next/image";
import Link from "next/link";

import { PageHero } from "@/components/marketing/page-hero";
import { buttonVariants } from "@/components/ui/button";
import { COMING_FEATURES, LIVE_FEATURES } from "@/lib/marketing/content";
import { cn } from "@/lib/utils";

export const metadata = { title: "Features" };

export default function FeaturesPage() {
  return (
    <div>
      <PageHero
        eyebrow="Features"
        title="Live modules today. Honest stages for what’s next."
        description="Analyzer, wardrobe try-on, color, grooming, daily practice, Discover, and Style DNA share one profile. Shopping and chat stay clearly labeled until they ship."
      />
      <div className="mx-auto max-w-6xl space-y-16 px-4 py-16 sm:px-6">
        <section className="space-y-4">
          <p className="text-xs tracking-[0.2em] text-accent uppercase">
            Live now
          </p>
          <h2 className="font-display text-3xl tracking-tight">
            What you can use after signup
          </h2>
        </section>
        {LIVE_FEATURES.map((feature, index) => (
          <section
            key={feature.title}
            id={feature.href.split("#")[1]}
            className={cn(
              "grid items-center gap-8 lg:grid-cols-2",
              index % 2 === 1 && "lg:[&>*:first-child]:order-2",
            )}
          >
            <div className="space-y-4">
              <h2 className="font-display text-3xl tracking-tight">
                {feature.title}
              </h2>
              <p className="text-muted-foreground">{feature.description}</p>
              <Link href="/signup" className={cn(buttonVariants())}>
                Start with an account
              </Link>
            </div>
            <div className="surface-panel overflow-hidden rounded-[1.4rem]">
              <Image
                src={feature.image}
                alt={`${feature.title} preview`}
                width={960}
                height={720}
                className="h-72 w-full object-cover"
              />
            </div>
          </section>
        ))}

        <section className="space-y-6 border-t border-border pt-12">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs tracking-[0.2em] text-muted-foreground uppercase">
              Coming next
            </p>
            <h2 className="font-display text-3xl tracking-tight">
              Labeled until the sources are real
            </h2>
            <p className="text-muted-foreground">
              These stay staged so the live product never pretends to have feeds
              or catalogs that do not exist yet.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {COMING_FEATURES.map((feature) => (
              <div
                key={feature.title}
                id={feature.href.split("#")[1]}
                className="rounded-2xl border border-dashed border-border bg-card/70 p-5"
              >
                <h3 className="font-display text-xl tracking-tight">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
