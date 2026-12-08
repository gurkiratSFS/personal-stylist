import Image from "next/image";
import Link from "next/link";

import { SaveInspirationButton } from "@/components/discover/save-inspiration-button";
import {
  FRESHNESS_LABELS,
  TREND_CATEGORIES,
  TREND_PROVIDERS,
  labelFor,
} from "@/lib/trends/options";
import type { FreshnessLabel } from "@/lib/trends/options";

export type TrendCardItem = {
  id: string;
  title: string;
  category: string;
  provider: string;
  region: string;
  source_url: string;
  published_at: string;
  freshness: FreshnessLabel;
  saved: boolean;
  media: Array<{ media_url: string; media_type: string }>;
};

export function TrendCard({ item }: { item: TrendCardItem }) {
  const image = item.media[0]?.media_url ?? null;
  const freshness =
    labelFor(FRESHNESS_LABELS, item.freshness) ?? item.freshness;
  const category = labelFor(TREND_CATEGORIES, item.category) ?? item.category;
  const provider = labelFor(TREND_PROVIDERS, item.provider) ?? item.provider;

  return (
    <article className="group flex flex-col overflow-hidden rounded-[1.2rem] border border-border bg-card">
      <Link href={`/discover/${item.id}`} className="relative block aspect-[4/5] bg-mist">
        {image ? (
          <Image
            src={image}
            alt=""
            fill
            unoptimized
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
            No media
          </div>
        )}
        <span className="absolute top-3 left-3 rounded-md bg-background/90 px-2 py-1 text-[10px] tracking-wide uppercase">
          {freshness}
        </span>
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="space-y-1">
          <p className="text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
            {category} · {provider}
            {item.region !== "global" ? ` · ${item.region}` : ""}
          </p>
          <Link
            href={`/discover/${item.id}`}
            className="font-display text-xl leading-snug tracking-tight hover:underline"
          >
            {item.title}
          </Link>
        </div>
        <div className="mt-auto flex items-center justify-between gap-2">
          <a
            href={item.source_url}
            target="_blank"
            rel="noreferrer"
            className="text-xs text-muted-foreground underline-offset-4 hover:underline"
          >
            Source
          </a>
          <SaveInspirationButton trendId={item.id} saved={item.saved} />
        </div>
      </div>
    </article>
  );
}
