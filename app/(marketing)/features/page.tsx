import Link from "next/link";

import { AudienceSection } from "@/components/marketing/audience-section";
import { CtaBand } from "@/components/marketing/cta-band";
import { FaqSection } from "@/components/marketing/faq-section";
import { FeatureIllustration } from "@/components/marketing/illustrations";
import { PageHero } from "@/components/marketing/page-hero";
import { JsonLd } from "@/components/seo/json-ld";
import { buttonVariants } from "@/components/ui/button";
import {
  AUDIENCES,
  FEATURE_BENEFITS,
  LIVE_FEATURES,
  MARKETING_FAQS,
  PAGE_SEO,
} from "@/lib/marketing/content";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { faqPageJsonLd } from "@/lib/seo/structured-data";
import { cn } from "@/lib/utils";

export const metadata = buildPageMetadata({
  title: PAGE_SEO.features.title,
  description: PAGE_SEO.features.description,
  path: "/features",
});

export default function FeaturesPage() {
  return (
    <div>
      <JsonLd data={faqPageJsonLd(MARKETING_FAQS)} />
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
            Each module answers a real styling decision. Live illustrations show
            the product motion — not stock photography filler.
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
                <Link
                  href={
                    feature.title === "AI Personal Assistant"
                      ? "/ai-stylist"
                      : "/signup"
                  }
                  className={cn(buttonVariants())}
                >
                  {feature.title === "AI Personal Assistant"
                    ? "Meet the AI stylist"
                    : "Start with an account"}
                </Link>
              </div>
              <FeatureIllustration
                title={feature.title}
                image={feature.image}
              />
            </section>
          );
        })}
      </div>

      <AudienceSection
        title="Built for people who want decisions, not more noise"
        description="Whether you’re optimizing weekdays or rebuilding a closet, DAILOOM meets you at the next useful action — often with a message."
        items={AUDIENCES}
      />

      <FaqSection
        title="Feature questions, answered plainly"
        description="What ships today, what the chatbot can do, and how honesty rules keep catalogs real."
        items={MARKETING_FAQS}
      />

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
