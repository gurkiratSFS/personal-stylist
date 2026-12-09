import Image from "next/image";
import Link from "next/link";

import { HeroChatIllustration } from "@/components/marketing/illustrations";
import { buttonVariants } from "@/components/ui/button";
import { PRODUCT_NAME } from "@/lib/brand";
import { cn } from "@/lib/utils";

export function LandingHero() {
  return (
    <section className="relative min-h-[92vh] overflow-hidden border-b border-border">
      <Image
        src="/images/hero-editorial.jpg"
        alt="Editorial fashion portrait representing personal style confidence"
        fill
        priority
        className="object-cover object-[center_20%]"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/88 to-background/35" />
      <div className="absolute inset-0 bg-gradient-to-t from-background/50 via-transparent to-background/20" />

      <div className="relative mx-auto grid min-h-[92vh] max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-20">
        <div className="max-w-xl space-y-7">
          <p className="text-xs tracking-[0.22em] text-accent uppercase">
            AI style companion · chat-first
          </p>
          <h1 className="font-display text-5xl leading-[0.98] tracking-tight sm:text-6xl lg:text-7xl">
            {PRODUCT_NAME}
          </h1>
          <p className="max-w-md text-lg text-muted-foreground sm:text-xl">
            Your stylist in chat — ask what to wear, share a photo, pull from
            your wardrobe, and open the right module in one conversation.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/signup"
              className={cn(buttonVariants({ size: "lg" }), "h-12 px-6")}
            >
              Start free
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
          <p className="text-sm text-muted-foreground">
            Also live: outfit analyzer, wardrobe try-on, color, grooming, and
            daily practice — one Style DNA.
          </p>
        </div>

        <div className="lg:justify-self-end">
          <HeroChatIllustration />
        </div>
      </div>
    </section>
  );
}
