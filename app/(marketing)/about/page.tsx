import Link from "next/link";

import { CtaBand } from "@/components/marketing/cta-band";
import { PageHero } from "@/components/marketing/page-hero";
import { buttonVariants } from "@/components/ui/button";
import { ABOUT_PRINCIPLES, PAGE_SEO } from "@/lib/marketing/content";
import { PRODUCT_NAME } from "@/lib/brand";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { cn } from "@/lib/utils";

export const metadata = buildPageMetadata({
  title: PAGE_SEO.about.title,
  description: PAGE_SEO.about.description,
  path: "/about",
});

export default function AboutPage() {
  return (
    <div>
      <PageHero
        eyebrow="About"
        title="Fashion entry. Personalization forever."
        description={`${PRODUCT_NAME} began as a response to fragmented tools — chatbots that forget you, rating apps that shame, and shopping feeds that ignore your wardrobe.`}
      />
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-16 text-lg leading-relaxed text-muted-foreground sm:px-6">
        <p>
          We believe style advice should be actionable, respectful, and grounded
          in what you already own. Scores describe coordination — never personal
          worth. Trends come from live sources. Products come from real
          retailers when that layer ships.
        </p>
        <p>
          The long-term vision is a companion that remembers your preferences,
          helps you practice better habits, and meets you whether you prefer a
          visual dashboard or conversation.
        </p>
        <p>
          We ship in finished phases so every screen you open is intentional —
          complete empty states included, not half-built placeholders.
        </p>
      </div>

      <section className="border-y border-border bg-mist/50 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs tracking-[0.2em] text-accent uppercase">
              Principles
            </p>
            <h2 className="mt-3 font-display text-3xl tracking-tight sm:text-4xl">
              How we decide what to build
            </h2>
            <p className="mt-3 text-muted-foreground">
              Product choices follow a short list of non-negotiables so growth
              never erodes trust.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {ABOUT_PRINCIPLES.map((item) => (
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

      <section className="py-20">
        <div className="mx-auto max-w-3xl space-y-6 px-4 sm:px-6">
          <h2 className="font-display text-3xl tracking-tight">
            Shipping philosophy
          </h2>
          <p className="text-lg leading-relaxed text-muted-foreground">
            Live modules are usable end-to-end. Coming-next features stay labeled
            until sources, keys, and quality bars are real. That honesty is part
            of the brand — the same way outfit scores refuse to invent certainty.
          </p>
          <Link
            href="/features"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            See what’s live
          </Link>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <CtaBand
          title={`Start your ${PRODUCT_NAME} profile`}
          description="Create an account and meet the companion built for decisions — private photos, honest scores, one Style DNA."
          secondaryHref="/contact"
          secondaryLabel="Talk to the team"
        />
      </div>
    </div>
  );
}
