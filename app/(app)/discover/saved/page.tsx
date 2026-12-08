import Link from "next/link";
import { connection } from "next/server";

import { TrendCard } from "@/components/discover/trend-card";
import { requireUser } from "@/lib/auth/session";
import { listSavedInspirations } from "@/lib/trends/service";

export const metadata = { title: "Saved inspiration" };
export const instant = false;

export default async function DiscoverSavedPage() {
  await connection();
  const user = await requireUser();
  const saved = await listSavedInspirations(user.id);
  const items = saved.filter((row) => row.trend);

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <p className="text-xs tracking-[0.18em] text-accent uppercase">
          Discover
        </p>
        <h1 className="font-display text-4xl tracking-tight">Saved</h1>
        <p className="max-w-2xl text-muted-foreground">
          Private inspiration from live trend sources — only you can see these.
        </p>
      </header>

      {items.length === 0 ? (
        <div className="rounded-[1.3rem] border border-border bg-card px-5 py-10 text-center">
          <p className="font-display text-2xl tracking-tight">Nothing saved yet</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Browse the feed and save looks you want to revisit.
          </p>
          <Link href="/discover" className="mt-4 inline-block text-sm underline">
            Back to feed
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((row) => {
            const trend = row.trend!;
            return (
              <TrendCard
                key={row.id}
                item={{
                  id: trend.id,
                  title: trend.title,
                  category: trend.category,
                  provider: trend.provider,
                  region: trend.region,
                  source_url: trend.source_url,
                  published_at: trend.published_at,
                  freshness: trend.freshness,
                  saved: true,
                  media: trend.media,
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
