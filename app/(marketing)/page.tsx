import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { AssistantShowcase } from "@/components/marketing/assistant-showcase";
import { AudienceSection } from "@/components/marketing/audience-section";
import { CtaBand } from "@/components/marketing/cta-band";
import { FaqSection } from "@/components/marketing/faq-section";
import { LandingHero } from "@/components/marketing/landing-hero";
import { GrowthStories } from "@/components/marketing/growth-stories";
import { PracticeShowcase } from "@/components/marketing/practice-showcase";
import { JsonLd } from "@/components/seo/json-ld";
import { buttonVariants } from "@/components/ui/button";
import { PRODUCT_NAME } from "@/lib/brand";
import {
  AUDIENCES,
  HOW_IT_WORKS,
  LANDING_LIVE_NOW,
  LANDING_PILLARS,
  LANDING_PROMISES,
  MARKETING_FAQS,
  PAGE_SEO,
} from "@/lib/marketing/content";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  faqPageJsonLd,
  organizationJsonLd,
  softwareApplicationJsonLd,
} from "@/lib/seo/structured-data";
import { cn } from "@/lib/utils";

export const metadata = {
  ...buildPageMetadata({
    title: PAGE_SEO.home.title,
    description: PAGE_SEO.home.description,
    path: "/",
  }),
  title: {
    absolute: `${PRODUCT_NAME} — AI Personal Stylist`,
  },
};

function PracticeShowcaseFallback() {
  return (
    <section className="border-b border-border bg-mist/50 py-20">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-4">
          <div className="h-3 w-28 animate-pulse rounded bg-border" />
          <div className="h-10 w-full max-w-md animate-pulse rounded bg-border" />
          <div className="h-20 w-full max-w-lg animate-pulse rounded bg-border" />
        </div>
        <div className="h-72 animate-pulse rounded-[1.4rem] border border-border bg-card" />
      </div>
    </section>
  );
}

export default function LandingPage() {
  return (
    <div>
      <JsonLd
        data={[
          organizationJsonLd(),
          softwareApplicationJsonLd(),
          faqPageJsonLd(MARKETING_FAQS),
        ]}
      />

      <LandingHero />

      <section className="border-b border-border bg-mist/60 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs tracking-[0.2em] text-accent uppercase">
              Why it feels different
            </p>
            <h2 className="mt-3 font-display text-3xl tracking-tight sm:text-4xl">
              Chat when you need speed. Modules when you need depth.
            </h2>
            <p className="mt-3 text-muted-foreground">
              Fashion apps pile on feeds. {PRODUCT_NAME} leads with a stylist you
              can message — then analyzer, wardrobe, and color when you want the
              full workspace.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {LANDING_PILLARS.map((item) => (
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

      <AssistantShowcase />

      <section className="border-b border-border py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs tracking-[0.2em] text-accent uppercase">
                Live today
              </p>
              <h2 className="mt-3 font-display text-3xl tracking-tight sm:text-4xl">
                Everything after signup
              </h2>
              <p className="mt-3 text-muted-foreground">
                Assistant-first Home, plus analyzer, wardrobe, color, grooming,
                practice, Discover, and Shopping — honest empty states when keys
                are missing.
              </p>
            </div>
            <Link
              href="/features"
              className="text-sm text-muted-foreground underline-offset-4 hover:underline"
            >
              Full feature list
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {LANDING_LIVE_NOW.map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className="group border-b border-border pb-4 transition-colors hover:border-accent/50"
              >
                <h3 className="font-display text-xl group-hover:text-accent">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.body}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-stone/50 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-12 max-w-2xl">
            <p className="text-xs tracking-[0.2em] text-accent uppercase">
              How it works
            </p>
            <h2 className="mt-3 font-display text-3xl tracking-tight sm:text-4xl">
              Four moves to a clearer wardrobe
            </h2>
            <p className="mt-3 text-muted-foreground">
              A short path from first message to daily practice — details and
              motion live on the full flow page.
            </p>
          </div>
          <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((item) => (
              <li key={item.step} className="space-y-2">
                <p className="font-display text-2xl text-accent/80">
                  {item.step}
                </p>
                <h3 className="font-display text-xl">{item.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </li>
            ))}
          </ol>
          <div className="mt-10">
            <Link
              href="/how-it-works"
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              See the full flow
            </Link>
          </div>
        </div>
      </section>

      <Suspense fallback={<PracticeShowcaseFallback />}>
        <PracticeShowcase />
      </Suspense>

      <Suspense fallback={null}>
        <GrowthStories />
      </Suspense>

      <AudienceSection
        title="Made for real dressing decisions"
        description="DAILOOM fits people who want clearer next steps — starting with a message, not another endless fashion feed."
        items={AUDIENCES}
      />

      <section className="border-b border-border py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs tracking-[0.2em] text-accent uppercase">
              Trust
            </p>
            <h2 className="mt-3 font-display text-3xl tracking-tight sm:text-4xl">
              Private photos. Honest scores. Your corrections.
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {LANDING_PROMISES.map((item) => (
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
        title="Common questions"
        description="What DAILOOM is, what the AI chatbot can do, and how live modules stay honest."
        items={MARKETING_FAQS}
      />

      <section className="relative overflow-hidden border-b border-border">
        <Image
          src="/images/lifestyle-mood.jpg"
          alt="Fashion textures and accessories mood board"
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-ink/55" />
        <div className="relative mx-auto max-w-6xl px-4 py-24 sm:px-6">
          <h2 className="max-w-xl font-display text-3xl text-white sm:text-4xl">
            Style is a practice. {PRODUCT_NAME} keeps you consistent.
          </h2>
          <p className="mt-4 max-w-lg text-white/75">
            Ask your AI stylist, analyze what you wore, file pieces into your
            wardrobe, lock your colors, and keep a daily practice pulse —
            shopping joins when sources are ready.
          </p>
          <Link
            href="/signup"
            className={cn(
              buttonVariants({ size: "lg" }),
              "mt-8 h-12 bg-white px-6 text-ink hover:bg-white/90",
            )}
          >
            Create your profile
          </Link>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <CtaBand
          title="Message your stylist today"
          description="Create a free account — Home opens into chat, with the rest of your Style DNA one ask away."
          primaryLabel="Get started"
          secondaryHref="/ai-stylist"
          secondaryLabel="Explore AI stylist"
        />
      </div>
    </div>
  );
}
