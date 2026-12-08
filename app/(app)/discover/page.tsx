import Link from "next/link";
import { connection } from "next/server";

import { DiscoverFilters } from "@/components/discover/discover-filters";
import { ProviderStatusBanner } from "@/components/discover/provider-status-banner";
import { TrendCard } from "@/components/discover/trend-card";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/session";
import { TREND_CATEGORIES } from "@/lib/trends/options";
import { listDiscoverFeed } from "@/lib/trends/service";
import { cn } from "@/lib/utils";

export const metadata = { title: "Discover" };
export const instant = false;

type SearchParams = Promise<{
  category?: string;
  region?: string;
}>;

export default async function DiscoverPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await connection();
  const user = await requireUser();
  const params = await searchParams;
  const category = TREND_CATEGORIES.some((c) => c.value === params.category)
    ? params.category
    : undefined;
  const region =
    params.region === "global" || params.region === "country"
      ? params.region
      : "for_you";

  const feed = await listDiscoverFeed(user.id, { category, region });
  const anyConfigured = feed.providers.some((p) => p.configured);

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <p className="text-xs tracking-[0.18em] text-accent uppercase">
          Discover
        </p>
        <h1 className="font-display text-4xl tracking-tight">Trends</h1>
        <p className="max-w-2xl text-muted-foreground">
          Live fashion and grooming signals from YouTube and Pinterest —
          personalized from your Style DNA, never invented filler.
        </p>
        <Link
          href="/discover/saved"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
        >
          Saved inspiration
        </Link>
      </header>

      <ProviderStatusBanner providers={feed.providers} />

      <DiscoverFilters
        category={category}
        region={region}
        country={feed.country}
      />

      {feed.items.length === 0 ? (
        <div className="rounded-[1.3rem] border border-border bg-card px-5 py-10 text-center">
          <p className="font-display text-2xl tracking-tight">
            {anyConfigured ? "No trends in this filter yet" : "Waiting on sources"}
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            {anyConfigured
              ? "Try another category or region, or wait for the next scheduled refresh."
              : "Configure at least one provider key and trigger /api/cron/trends-refresh."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {feed.items.map((item) => (
            <TrendCard
              key={item.id}
              item={{
                id: item.id,
                title: item.title,
                category: item.category,
                provider: item.provider,
                region: item.region,
                source_url: item.source_url,
                published_at: item.published_at,
                freshness: item.freshness,
                saved: item.saved,
                media: item.media,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
