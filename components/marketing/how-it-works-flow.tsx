"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import {
  FeatureIllustration,
  type IllustrationKind,
} from "@/components/marketing/illustrations";
import { buttonVariants } from "@/components/ui/button";
import { HOW_IT_WORKS_DETAIL } from "@/lib/marketing/content";
import { cn } from "@/lib/utils";

const STEP_ART: IllustrationKind[] = [
  "assistant",
  "analyzer",
  "wardrobe",
  "color",
];

function FlowStep({
  item,
  kind,
  index,
}: {
  item: (typeof HOW_IT_WORKS_DETAIL)[number];
  kind: IllustrationKind;
  index: number;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const [active, setActive] = useState(false);
  const reverse = index % 2 === 1;

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(true);
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <li
      ref={ref}
      className={cn(
        "relative grid gap-8 lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:gap-10",
        "transition-opacity duration-700",
        active ? "opacity-100" : "opacity-55",
      )}
    >
      <div
        className={cn(
          "space-y-4 lg:col-start-1",
          reverse && "lg:col-start-3 lg:text-right",
        )}
      >
        <p className="font-display text-5xl tracking-tight text-accent/70">
          {item.step}
        </p>
        <h2 className="font-display text-3xl tracking-tight">{item.title}</h2>
        <p className="text-muted-foreground">{item.description}</p>
        <p
          className={cn(
            "border-accent/40 text-sm text-foreground/90",
            reverse
              ? "border-r-2 pr-4 lg:ml-auto"
              : "border-l-2 pl-4",
          )}
        >
          {item.outcome}
        </p>
      </div>

      <div className="relative z-10 mx-auto flex size-12 items-center justify-center lg:col-start-2">
        <span
          className={cn(
            "absolute size-12 rounded-full border-2 transition-colors duration-500",
            active
              ? "border-accent bg-accent/15"
              : "border-border bg-background",
          )}
        />
        <span
          className={cn(
            "relative size-3 rounded-full transition-colors duration-500",
            active ? "bg-accent" : "bg-muted-foreground/40",
          )}
        />
      </div>

      <div
        className={cn(
          "lg:col-start-3",
          reverse && "lg:col-start-1 lg:row-start-1",
        )}
      >
        <FeatureIllustration
          kind={kind}
          className="min-h-[18rem]"
          motionDelayMs={index * 60}
        />
      </div>
    </li>
  );
}

export function HowItWorksFlow() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="relative">
        <div
          className="pointer-events-none absolute top-8 bottom-8 left-1/2 hidden w-px -translate-x-1/2 bg-gradient-to-b from-accent/50 via-border to-accent/30 lg:block"
          aria-hidden
        />
        <ol className="space-y-20 lg:space-y-28">
          {HOW_IT_WORKS_DETAIL.map((item, index) => (
            <FlowStep
              key={item.step}
              item={item}
              index={index}
              kind={STEP_ART[index] ?? "assistant"}
            />
          ))}
        </ol>
      </div>

      <section className="mt-20 overflow-hidden rounded-[1.6rem] border border-border bg-gradient-to-br from-mist via-background to-mist/40 p-8 sm:p-10">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div className="space-y-3">
            <p className="text-xs tracking-[0.2em] text-accent uppercase">
              What you walk away with
            </p>
            <h2 className="font-display text-3xl tracking-tight">
              A connected practice, not a one-off tip
            </h2>
            <p className="max-w-xl text-muted-foreground">
              Chat gets you unstuck fast. Reports improve what you wear today.
              Wardrobe and calendar make wins repeatable. Color and grooming keep
              the whole look coherent.
            </p>
          </div>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li className="flex gap-2">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />
              An AI stylist on Home that can act in the app
            </li>
            <li className="flex gap-2">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />
              Clear outfit fixes you can apply tonight
            </li>
            <li className="flex gap-2">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />
              A closet that remembers combinations and try-ons
            </li>
            <li className="flex gap-2">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />
              Palette + grooming on the same Style DNA
            </li>
          </ul>
        </div>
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
  );
}
