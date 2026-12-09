import Link from "next/link";

import { CtaBand } from "@/components/marketing/cta-band";
import { FaqSection } from "@/components/marketing/faq-section";
import {
  FeatureIllustration,
  type IllustrationKind,
} from "@/components/marketing/illustrations";
import { PageHero } from "@/components/marketing/page-hero";
import { JsonLd } from "@/components/seo/json-ld";
import { buttonVariants } from "@/components/ui/button";
import {
  HOW_IT_WORKS_DETAIL,
  MARKETING_FAQS,
  PAGE_SEO,
} from "@/lib/marketing/content";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { faqPageJsonLd } from "@/lib/seo/structured-data";
import { cn } from "@/lib/utils";

export const metadata = buildPageMetadata({
  title: PAGE_SEO.howItWorks.title,
  description: PAGE_SEO.howItWorks.description,
  path: "/how-it-works",
});

const STEP_ART: IllustrationKind[] = [
  "assistant",
  "analyzer",
  "wardrobe",
  "color",
];

export default function HowItWorksPage() {
  return (
    <div>
      <JsonLd data={faqPageJsonLd(MARKETING_FAQS.slice(0, 4))} />
      <PageHero
        eyebrow="How it works"
        title="From first message to a closet that works"
        description="Ask your AI stylist, upload a look, build from pieces you own, then lock color and practice — one Style DNA across every step."
      />
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <ol className="space-y-8">
          {HOW_IT_WORKS_DETAIL.map((item, index) => (
            <li
              key={item.step}
              className="grid gap-6 rounded-[1.4rem] border border-border bg-card p-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center"
            >
              <FeatureIllustration kind={STEP_ART[index] ?? "assistant"} />
              <div>
                <span className="font-display text-4xl text-accent">
                  {item.step}
                </span>
                <h2 className="mt-2 font-display text-2xl">{item.title}</h2>
                <p className="mt-2 max-w-2xl text-muted-foreground">
                  {item.description}
                </p>
                <p className="mt-4 max-w-2xl border-l-2 border-accent/40 pl-4 text-sm text-foreground/90">
                  {item.outcome}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <section className="mt-16 grid gap-8 rounded-[1.5rem] border border-border bg-mist/60 p-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div className="space-y-3">
            <p className="text-xs tracking-[0.2em] text-accent uppercase">
              What you walk away with
            </p>
            <h2 className="font-display text-3xl tracking-tight">
              A connected practice, not a one-off tip
            </h2>
            <p className="text-muted-foreground">
              Chat gets you unstuck fast. Reports improve what you wear today.
              Wardrobe and calendar make wins repeatable. Color and grooming keep
              the whole look coherent.
            </p>
          </div>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li>An AI stylist on Home that can act in the app</li>
            <li>Clear outfit fixes you can apply tonight</li>
            <li>A closet that remembers combinations and try-ons</li>
            <li>Palette + grooming on the same Style DNA</li>
          </ul>
        </section>

        <div className="mt-12 flex flex-wrap gap-3">
          <Link
            href="/signup"
            className={cn(buttonVariants({ size: "lg" }), "h-12 px-6")}
          >
            Create your profile
          </Link>
          <Link
            href="/ai-stylist"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-12 px-6",
            )}
          >
            Meet the AI stylist
          </Link>
        </div>
      </div>

      <FaqSection
        title="Before you start"
        description="Quick answers on the chatbot, privacy, and what is live today."
        items={MARKETING_FAQS}
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <CtaBand
          title="Ready for step one?"
          description="Create an account — Home opens into chat so you can ask what to wear right away."
          secondaryHref="/features"
          secondaryLabel="Browse features"
        />
      </div>
    </div>
  );
}
