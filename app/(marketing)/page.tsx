import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { AudienceSection } from "@/components/marketing/audience-section";
import { CtaBand } from "@/components/marketing/cta-band";
import { FaqSection } from "@/components/marketing/faq-section";
import { PracticeShowcase } from "@/components/marketing/practice-showcase";
import { JsonLd } from "@/components/seo/json-ld";
import { buttonVariants } from "@/components/ui/button";
import { PRODUCT_NAME } from "@/lib/brand";
import {
  AUDIENCES,
  COMING_FEATURES,
  HOW_IT_WORKS,
  LANDING_LIVE_NOW,
  LANDING_PILLARS,
  LANDING_PROMISES,
  LIVE_FEATURES,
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
      <section className="relative min-h-[88vh] overflow-hidden border-b border-border">
        <Image
          src="/images/hero-editorial.jpg"
          alt="Editorial fashion portrait representing personal style confidence"
          fill
          priority
          className="object-cover object-[center_20%]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/75 to-background/25" />
        <div className="relative mx-auto flex min-h-[88vh] max-w-6xl flex-col justify-end px-4 py-16 sm:px-6 lg:justify-center lg:py-24">
          <div className="max-w-xl space-y-7">
            <p className="text-xs tracking-[0.22em] text-accent uppercase">
              AI style & lifestyle companion
            </p>
            <h1 className="font-display text-4xl leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              {PRODUCT_NAME}
            </h1>
            <p className="text-lg text-muted-foreground sm:text-xl">
              Understand a look, wear what you own better, and lock colors that
              suit you — one private Style DNA across analyze, closet, and practice.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/signup"
                className={cn(buttonVariants({ size: "lg" }), "h-12 px-6")}
              >
                Start free
              </Link>
              <Link
                href="/how-it-works"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-12 px-6",
                )}
              >
                See how it works
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-mist/60 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs tracking-[0.2em] text-accent uppercase">
              Why it feels different
            </p>
            <h2 className="mt-3 font-display text-3xl tracking-tight sm:text-4xl">
              Built for decisions, not vibes alone
            </h2>
            <p className="mt-3 text-muted-foreground">
              Fashion apps often pile on feeds. {PRODUCT_NAME} leads with the
              next useful action — what to wear better, what you already own, and
              which colors actually suit you.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {LANDING_PILLARS.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-border bg-card p-6"
              >
                <h3 className="font-display text-xl">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-border py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs tracking-[0.2em] text-accent uppercase">
                Live today
              </p>
              <h2 className="mt-3 font-display text-3xl tracking-tight sm:text-4xl">
                Modules you can use after signup
              </h2>
              <p className="mt-3 text-muted-foreground">
                Analyzer, wardrobe try-on, color, grooming, daily practice,
                Discover, Shopping, and the AI Assistant are live — with honest
                empty states when provider keys are missing.
              </p>
            </div>
            <Link
              href="/features"
              className="text-sm text-muted-foreground underline-offset-4 hover:underline"
            >
              Full feature list
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {LANDING_LIVE_NOW.map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className="group rounded-[1.3rem] border border-border bg-card p-5 transition-colors hover:border-accent/40"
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

      <Suspense fallback={<PracticeShowcaseFallback />}>
        <PracticeShowcase />
      </Suspense>

      <section className="border-b border-border py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-12 max-w-2xl">
            <p className="text-xs tracking-[0.2em] text-accent uppercase">
              How it works
            </p>
            <h2 className="mt-3 font-display text-3xl tracking-tight sm:text-4xl">
              A product map, not a feature dump
            </h2>
            <p className="mt-3 text-muted-foreground">
              Four connected moves: report a look, dress from your closet, lock
              colors, then open grooming when you want the full picture.
            </p>
          </div>
          <ol className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((item) => (
              <li
                key={item.step}
                className="rounded-2xl border border-border bg-card p-6 transition-transform duration-300 hover:-translate-y-1"
              >
                <p className="font-display text-3xl text-accent/80">{item.step}</p>
                <h3 className="mt-4 font-display text-xl">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-b border-border py-20">
        <div className="mx-auto max-w-6xl space-y-16 px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs tracking-[0.2em] text-accent uppercase">
              Features
            </p>
            <h2 className="mt-3 font-display text-3xl tracking-tight sm:text-4xl">
              Live modules that share one Style DNA
            </h2>
            <p className="mt-3 text-muted-foreground">
              Outfit reports, wardrobe try-on, color, grooming, Discover, daily
              practice, Shopping, Assistant, and profile sit together today —
              one Style DNA across the product.
            </p>
          </div>
          {LIVE_FEATURES.slice(0, 4).map((feature, index) => (
            <div
              key={feature.title}
              className={cn(
                "grid items-center gap-8 lg:grid-cols-2",
                index % 2 === 1 && "lg:[&>*:first-child]:order-2",
              )}
            >
              <div className="space-y-4">
                <p className="text-xs tracking-[0.16em] text-accent uppercase">
                  Live now
                </p>
                <h3 className="font-display text-3xl tracking-tight">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground">{feature.description}</p>
                <Link
                  href={feature.href}
                  className={cn(buttonVariants({ variant: "outline" }))}
                >
                  Learn more
                </Link>
              </div>
              <div className="surface-panel overflow-hidden rounded-[1.4rem]">
                <Image
                  src={feature.image}
                  alt={`${feature.title} visual`}
                  width={960}
                  height={720}
                  className="h-72 w-full object-cover sm:h-80"
                />
              </div>
            </div>
          ))}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {LIVE_FEATURES.slice(4).map((feature) => (
              <Link
                key={feature.title}
                href={feature.href}
                className="group rounded-2xl border border-border bg-card p-5 transition-colors hover:border-accent/40"
              >
                <p className="text-[10px] tracking-[0.14em] text-accent uppercase">
                  Live
                </p>
                <h3 className="mt-2 font-display text-lg group-hover:text-accent">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </Link>
            ))}
            {COMING_FEATURES.map((feature) => (
              <Link
                key={feature.title}
                href={feature.href}
                className="group rounded-2xl border border-dashed border-border bg-card/70 p-5 transition-colors hover:border-accent/40"
              >
                <p className="text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                  Coming next
                </p>
                <h3 className="mt-2 font-display text-lg group-hover:text-accent">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-stone/70 py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2">
          <div className="space-y-4">
            <p className="text-xs tracking-[0.2em] text-accent uppercase">
              Product preview
            </p>
            <h2 className="font-display text-3xl tracking-tight sm:text-4xl">
              Designed like a fashion platform. Built like a personal tool.
            </h2>
            <p className="text-muted-foreground">
              Outfit reports, wardrobe try-on, color corrections, and grooming
              barber cards are real product surfaces — not wireframe placeholders.
            </p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Home opens into a full-width AI Assistant with saved chats.</li>
              <li>Try-on previews follow saved looks onto the calendar.</li>
              <li>Discover and Shopping stay honest when keys are missing.</li>
            </ul>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="surface-panel overflow-hidden rounded-2xl">
              <Image
                src="/images/preview-outfit-ui.jpg"
                alt="Preview of the outfit analysis interface"
                width={800}
                height={600}
                className="h-56 w-full object-cover"
              />
            </div>
            <div className="surface-panel overflow-hidden rounded-2xl">
              <Image
                src="/images/preview-wardrobe-ui.jpg"
                alt="Preview of the digital wardrobe interface"
                width={800}
                height={600}
                className="h-56 w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <AudienceSection
        title="Made for real dressing decisions"
        description="DAILOOM fits people who want clearer next steps — not another endless fashion feed."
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
              <div
                key={item.title}
                className="rounded-2xl border border-border bg-card p-6"
              >
                <h3 className="font-display text-xl">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FaqSection
        title="Common questions"
        description="What DAILOOM is, how scoring works, and how live modules stay honest."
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
            Analyze what you wore, file the pieces into your wardrobe, lock your
            colors, and keep a daily practice pulse — shopping and chat join when
            their sources are ready.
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
          title="Create your personal style profile"
          description="Start with an account. Style essentials and DNA follow as you explore — photos and appearance stay optional."
          primaryLabel="Get started"
          secondaryHref="/login"
          secondaryLabel="Sign in"
        />
      </div>
    </div>
  );
}
