import { connection } from "next/server";

import { DiscoverFeed } from "@/components/discover/discover-feed";
import { DiscoverFilters } from "@/components/discover/discover-filters";
import { ProviderStatusBanner } from "@/components/discover/provider-status-banner";
import { requireUser } from "@/lib/auth/session";
import { TREND_CATEGORIES } from "@/lib/trends/options";
import { DISCOVER_PAGE_SIZE, listDiscoverFeed } from "@/lib/trends/service";

export const metadata = { title: "Discover" };
export const instant = false;

type SearchParams = Promise<{
  category?: string;
  region?: string;
  q?: string;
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
  const q = params.q?.trim() || undefined;

  const feed = await listDiscoverFeed(user.id, {
    category,
    region,
    q,
    limit: DISCOVER_PAGE_SIZE,
    offset: 0,
  });
  const anyConfigured = feed.providers.some((p) => p.configured);
  const items = feed.items.map((item) => ({
    id: item.id,
    title: item.title,
    category: item.category,
    provider: item.provider,
    region: item.region,
    source_url: item.source_url,
    published_at: item.published_at,
    freshness: item.freshness,
    saved: item.saved,
    media: item.media.map((m) => ({
      media_url: m.media_url,
      media_type: m.media_type,
    })),
    videos: item.videos.map((v) => ({
      platform: v.platform,
      thumbnail_url: v.thumbnail_url,
      embed_url: v.embed_url,
    })),
  }));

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
      </header>

      <ProviderStatusBanner providers={feed.providers} />

      <DiscoverFilters
        category={category}
        region={region}
        country={feed.country}
        q={q ?? ""}
      />

      {items.length === 0 ? (
        <div className="rounded-[1.3rem] border border-border bg-card px-5 py-10 text-center">
          <p className="font-display text-2xl tracking-tight">
            {anyConfigured
              ? q
                ? "No trends match that search"
                : "No trends in this filter yet"
              : "Waiting on sources"}
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            {anyConfigured
              ? q
                ? "Try another phrase, category, or region."
                : "Try another category or region, or wait for the next scheduled refresh."
              : "Configure at least one provider key and trigger /api/cron/trends-refresh."}
          </p>
        </div>
      ) : (
        <DiscoverFeed
          initialItems={items}
          initialHasMore={feed.hasMore}
          category={category}
          region={region}
          q={q}
        />
      )}
    </div>
  );
}
