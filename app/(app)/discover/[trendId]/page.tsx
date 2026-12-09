import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { SaveInspirationButton } from "@/components/discover/save-inspiration-button";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/session";
import {
  FRESHNESS_LABELS,
  TREND_CATEGORIES,
  TREND_PROVIDERS,
  TREND_STATUSES,
  labelFor,
} from "@/lib/trends/options";
import { getTrendDetail } from "@/lib/trends/service";
import { cn } from "@/lib/utils";

export const metadata = { title: "Trend" };
export const instant = false;

export default async function TrendDetailPage({
  params,
}: {
  params: Promise<{ trendId: string }>;
}) {
  await connection();
  const user = await requireUser();
  const { trendId } = await params;
  const trend = await getTrendDetail(user.id, trendId);
  if (!trend) notFound();

  const image = trend.media[0]?.media_url ?? null;
  const youtube = trend.videos.find((v) => v.platform === "youtube");
  const published = new Date(trend.published_at).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="flex h-full min-h-0 flex-col gap-6">

      <div className="grid min-h-0 flex-1 gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:overflow-hidden">
        <div className="min-w-0 lg:self-start">
          {youtube?.embed_url ? (
            <div className="aspect-video overflow-hidden rounded-[1.3rem] border border-border bg-black">
              <iframe
                title={youtube.title}
                src={youtube.embed_url}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : image ? (
            <div className="relative aspect-[4/5] max-h-[min(70vh,36rem)] overflow-hidden rounded-[1.3rem] border border-border bg-mist lg:max-h-full">
              <Image
                src={image}
                alt=""
                fill
                unoptimized
                className="object-cover"
              />
            </div>
          ) : (
            <div className="flex aspect-[4/5] max-h-[min(70vh,36rem)] items-center justify-center rounded-[1.3rem] border border-border bg-mist text-sm text-muted-foreground lg:max-h-full">
              No media attached
            </div>
          )}
        </div>

        <div className="min-h-0 space-y-5 lg:overflow-y-auto lg:overscroll-contain lg:pr-1">
          <div className="space-y-2">
            <p className="text-xs tracking-[0.18em] text-accent uppercase">
              {labelFor(TREND_CATEGORIES, trend.category)} ·{" "}
              {labelFor(TREND_PROVIDERS, trend.provider)}
            </p>
            <h1 className="font-display text-4xl tracking-tight">{trend.title}</h1>
            <p className="text-sm text-muted-foreground">
              {labelFor(FRESHNESS_LABELS, trend.freshness)} · Published{" "}
              {published}
              {trend.status !== "unknown"
                ? ` · ${labelFor(TREND_STATUSES, trend.status)}`
                : ""}
              {trend.region !== "global" ? ` · ${trend.region}` : " · Global"}
            </p>
          </div>

          {trend.description ? (
            <p className="text-muted-foreground whitespace-pre-wrap">
              {trend.description}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            <SaveInspirationButton trendId={trend.id} saved={trend.saved} />
            <a
              href={trend.source_url}
              target="_blank"
              rel="noreferrer"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              Open source
            </a>
          </div>

          <div className="space-y-2 rounded-[1.2rem] border border-border bg-card p-4">
            <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
              Try next
            </p>
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/wardrobe/combinations?fromTrend=${encodeURIComponent(trend.id)}&trendTitle=${encodeURIComponent(trend.title)}`}
                className={cn(buttonVariants({ size: "sm" }))}
              >
                Recreate with my closet
              </Link>
              <Link
                href="/color/results"
                className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
              >
                Relate to color
              </Link>
              <Link
                href={`/shopping?q=${encodeURIComponent(trend.title.slice(0, 80))}`}
                className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
              >
                Shop similar
              </Link>
            </div>
          </div>

          {trend.source ? (
            <p className="text-xs text-muted-foreground">
              Via {trend.source.name}
              {trend.source.homepage_url ? (
                <>
                  {" "}
                  ·{" "}
                  <a
                    href={trend.source.homepage_url}
                    target="_blank"
                    rel="noreferrer"
                    className="underline"
                  >
                    Homepage
                  </a>
                </>
              ) : null}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
