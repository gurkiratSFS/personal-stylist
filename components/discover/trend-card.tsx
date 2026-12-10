import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";

import { SaveInspirationButton } from "@/components/discover/save-inspiration-button";
import {
  FRESHNESS_LABELS,
  TREND_CATEGORIES,
  TREND_PROVIDERS,
  labelFor,
} from "@/lib/trends/options";
import type { FreshnessLabel } from "@/lib/trends/options";
import { cn } from "@/lib/utils";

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
  videos?: Array<{
    platform: string;
    thumbnail_url: string | null;
    embed_url: string | null;
  }>;
};

function isYoutubeCard(item: TrendCardItem) {
  if (item.provider === "youtube") return true;
  return (item.videos ?? []).some((v) => v.platform === "youtube");
}

export function TrendCard({ item }: { item: TrendCardItem }) {
  const youtube = isYoutubeCard(item);
  const youtubeThumb =
    (item.videos ?? []).find((v) => v.platform === "youtube")?.thumbnail_url ??
    null;
  const image = youtubeThumb ?? item.media[0]?.media_url ?? null;
  const freshness =
    labelFor(FRESHNESS_LABELS, item.freshness) ?? item.freshness;
  const category = labelFor(TREND_CATEGORIES, item.category) ?? item.category;
  const provider = labelFor(TREND_PROVIDERS, item.provider) ?? item.provider;

  if (youtube) {
    return (
      <article className="group mb-4 break-inside-avoid overflow-hidden rounded-[1.2rem] border border-border bg-card">
        <Link
          href={`/discover/${item.id}`}
          className="relative block aspect-video bg-mist"
        >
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
          <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
          <span className="absolute top-3 left-3 rounded-md bg-background/90 px-2 py-1 text-[10px] tracking-wide uppercase">
            {freshness}
          </span>
          <span className="absolute top-1/2 left-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-background/90 shadow-lg transition group-hover:scale-105">
            <Play className="size-5 fill-foreground text-foreground" aria-hidden />
          </span>
          <div className="absolute inset-x-0 bottom-0 space-y-1 p-4">
            <p className="text-[10px] tracking-[0.14em] text-white/80 uppercase">
              {category} · {provider}
            </p>
            <h2 className="font-display text-lg leading-snug tracking-tight text-white">
              {item.title}
            </h2>
          </div>
        </Link>
        <div className="flex items-center justify-between gap-2 px-4 py-3">
          <a
            href={item.source_url}
            target="_blank"
            rel="noreferrer"
            className="text-xs text-muted-foreground underline-offset-4 hover:underline"
          >
            Watch source
          </a>
          <SaveInspirationButton trendId={item.id} saved={item.saved} />
        </div>
      </article>
    );
  }

  return (
    <article className="group mb-4 break-inside-avoid overflow-hidden rounded-[1.2rem] border border-border bg-card">
      <Link
        href={`/discover/${item.id}`}
        className={cn("relative block bg-mist", "aspect-[3/4]")}
      >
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
      <div className="flex flex-col gap-3 p-4">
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
