import { CtaBand } from "@/components/marketing/cta-band";
import { FeatureIllustration } from "@/components/marketing/illustrations";
import { PageHero } from "@/components/marketing/page-hero";
import {
  FEATURE_BENEFITS,
  LIVE_FEATURES,
  PAGE_SEO,
} from "@/lib/marketing/content";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { cn } from "@/lib/utils";

export const metadata = buildPageMetadata({
  title: PAGE_SEO.features.title,
  description: PAGE_SEO.features.description,
  path: "/features",
});

export default function FeaturesPage() {
  return (
    <div>
      <PageHero
        eyebrow="Features"
        title="Chat, closet, color — one Style DNA"
        description="Start with the AI assistant on Home, then open analyzer, wardrobe, grooming, and more when you want a deeper workspace."
      />

      <div className="mx-auto max-w-6xl space-y-16 px-4 py-16 sm:px-6">
        <section className="space-y-4">
          <p className="text-xs tracking-[0.2em] text-accent uppercase">
            Live now
          </p>
          <h2 className="font-display text-3xl tracking-tight">
            What you can use after signup
          </h2>
          <p className="max-w-2xl text-muted-foreground">
            Each module answers a real styling decision. Illustrations show the
            product in motion — not stock photography filler.
          </p>
        </section>

        {LIVE_FEATURES.map((feature, index) => {
          const benefits = FEATURE_BENEFITS[feature.title] ?? [];
          const anchor = feature.href.includes("#")
            ? feature.href.split("#")[1]
            : feature.title.toLowerCase().replace(/\s+/g, "-");
          return (
            <section
              key={feature.title}
              id={anchor}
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
                {benefits.length > 0 ? (
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    {benefits.map((benefit) => (
                      <li key={benefit} className="flex gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
              <FeatureIllustration
                title={feature.title}
                image={feature.image}
                motionDelayMs={index * 40}
              />
            </section>
          );
        })}
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <CtaBand
          title="Put the live modules to work"
          description="Create a free account — chat opens on Home, with analyzer, wardrobe, and color one ask away."
          secondaryHref="/ai-stylist"
          secondaryLabel="Explore AI stylist"
        />
      </div>
    </div>
  );
}
