import Link from "next/link";

import { CtaBand } from "@/components/marketing/cta-band";
import { FaqSection } from "@/components/marketing/faq-section";
import {
  FeatureIllustration,
  HeroChatIllustration,
} from "@/components/marketing/illustrations";
import { PageHero } from "@/components/marketing/page-hero";
import { JsonLd } from "@/components/seo/json-ld";
import { buttonVariants } from "@/components/ui/button";
import { PRODUCT_NAME } from "@/lib/brand";
import { MARKETING_FAQS, PAGE_SEO } from "@/lib/marketing/content";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { faqPageJsonLd } from "@/lib/seo/structured-data";
import { cn } from "@/lib/utils";

export const metadata = buildPageMetadata({
  title: PAGE_SEO.aiStylist.title,
  description: PAGE_SEO.aiStylist.description,
  path: "/ai-stylist",
});

const SCENARIOS = [
  {
    title: "Morning decision",
    prompt: "I have a board meeting and rain later — what from my closet?",
    kind: "wardrobe" as const,
  },
  {
    title: "Photo check",
    prompt: "Does this outfit work for a gallery opening?",
    kind: "analyzer" as const,
  },
  {
    title: "Shop the gap",
    prompt: "Find a belt under my budget that matches my palette.",
    kind: "shopping" as const,
  },
] as const;

const CAPABILITIES = [
  {
    title: "Knows your Style DNA",
    body: "Answers pull from wardrobe, color, and preferences — not a generic fashion feed.",
  },
  {
    title: "Acts in the product",
    body: "Allowlisted tools can open modules, update notes, and search products when sources are keyed.",
  },
  {
    title: "Stays honest",
    body: "Missing shopping or trend keys surface as clear empty states — never invented catalogs.",
  },
] as const;

const ASSISTANT_FAQS = [
  MARKETING_FAQS[0],
  {
    question: "What can the AI stylist do in chat?",
    answer:
      "Ask styling questions, share outfit photos, search products when shopping is configured, update preferences, and open the right module — through allowlisted tools tied to your account.",
  },
  {
    question: "Does chat replace the other modules?",
    answer:
      "No. Chat is the fastest front door. Analyzer, wardrobe, color, and grooming stay available when you want a full workspace — and the assistant can send you there.",
  },
  MARKETING_FAQS[3],
];

export default function AiStylistPage() {
  return (
    <div>
      <JsonLd data={faqPageJsonLd(ASSISTANT_FAQS)} />
      <PageHero
        eyebrow="AI Personal Assistant"
        title="A stylist you can message anytime"
        description={`${PRODUCT_NAME} opens with chat on Home — streaming answers, saved threads, image share, and real actions on your Style DNA.`}
      />

      <section className="border-b border-border py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
          <div className="space-y-5">
            <h2 className="font-display text-3xl tracking-tight sm:text-4xl">
              Conversation that knows your closet
            </h2>
            <p className="text-muted-foreground">
              Not a generic fashion bot. The assistant works with your wardrobe,
              color profile, and preferences — and stays honest when a shopping
              or trend source isn’t configured.
            </p>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>
                Full-width chat on Home with previous threads when you want them
              </li>
              <li>Streaming replies with clear tool status while it works</li>
              <li>
                Allowlisted actions only — no invented products or fake scores
              </li>
            </ul>
            <Link
              href="/signup"
              className={cn(buttonVariants({ size: "lg" }), "h-12 px-6")}
            >
              Start chatting free
            </Link>
          </div>
          <HeroChatIllustration />
        </div>
      </section>

      <section className="border-b border-border bg-mist/50 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs tracking-[0.2em] text-accent uppercase">
              Try asking
            </p>
            <h2 className="mt-3 font-display text-3xl tracking-tight sm:text-4xl">
              Everyday prompts the assistant is built for
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {SCENARIOS.map((item, index) => (
              <div key={item.title} className="space-y-4">
                <FeatureIllustration
                  kind={item.kind}
                  className="min-h-0 p-4"
                  motionDelayMs={index * 80}
                />
                <div>
                  <h3 className="font-display text-xl">{item.title}</h3>
                  <p className="mt-2 text-sm italic text-muted-foreground">
                    “{item.prompt}”
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-border py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs tracking-[0.2em] text-accent uppercase">
              Why chat first
            </p>
            <h2 className="mt-3 font-display text-3xl tracking-tight sm:text-4xl">
              Built to decide with you — not browse at you
            </h2>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {CAPABILITIES.map((item) => (
              <div key={item.title} className="space-y-3">
                <h3 className="font-display text-xl">{item.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FaqSection
        title="AI stylist questions"
        description="What chat can do, how it stays private, and how it connects to the rest of DAILOOM."
        items={ASSISTANT_FAQS}
      />

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <CtaBand
          title="Message your stylist after signup"
          description="Create a free account — Home opens into chat, with analyzer, wardrobe, and color one ask away."
          secondaryHref="/features"
          secondaryLabel="Browse all features"
        />
      </div>
    </div>
  );
}
