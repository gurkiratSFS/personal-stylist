import Link from "next/link";

import { FeatureIllustration } from "@/components/marketing/illustrations";
import { buttonVariants } from "@/components/ui/button";
import { PRODUCT_NAME } from "@/lib/brand";
import { cn } from "@/lib/utils";

const CAPABILITIES = [
  {
    title: "Ask in plain language",
    body: "Client dinner, weekend travel, “what goes with these jeans?” — get answers grounded in your closet.",
  },
  {
    title: "Share a photo",
    body: "Drop an outfit or piece into chat. The assistant can analyze and suggest next steps without leaving the thread.",
  },
  {
    title: "Take real actions",
    body: "Open modules, search products, and update preferences through allowlisted tools — never invented catalogs.",
  },
] as const;

export function AssistantShowcase() {
  return (
    <section className="border-b border-border bg-ink py-20 text-primary-foreground">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[0.95fr_1.05fr]">
        <FeatureIllustration
          kind="assistant"
          className="border-white/15 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.65)]"
        />
        <div className="space-y-6">
          <p className="text-xs tracking-[0.2em] text-accent uppercase">
            AI Personal Assistant
          </p>
          <h2 className="font-display text-3xl tracking-tight sm:text-4xl">
            Chat that actually styles you
          </h2>
          <p className="max-w-xl text-white/75">
            {PRODUCT_NAME} puts a full assistant on Home — streaming replies,
            saved threads, and tools wired to your wardrobe, color, shopping,
            and more.
          </p>
          <ul className="space-y-4">
            {CAPABILITIES.map((item) => (
              <li key={item.title} className="border-l border-accent/50 pl-4">
                <p className="font-medium text-white">{item.title}</p>
                <p className="mt-1 text-sm text-white/65">{item.body}</p>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/signup"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-11 bg-white px-5 text-ink hover:bg-white/90",
              )}
            >
              Chat after signup
            </Link>
            <Link
              href="/ai-stylist"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-11 border-white/30 bg-transparent px-5 text-white hover:bg-white/10 hover:text-white",
              )}
            >
              See how chat works
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
