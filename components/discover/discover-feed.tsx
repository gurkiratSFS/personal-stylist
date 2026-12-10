"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";

import { loadDiscoverPageAction } from "@/app/discover/actions";
import {
  TrendCard,
  type TrendCardItem,
} from "@/components/discover/trend-card";

export function DiscoverFeed({
  initialItems,
  initialHasMore,
  category,
  region,
  q,
}: {
  initialItems: TrendCardItem[];
  initialHasMore: boolean;
  category?: string;
  region: "for_you" | "global" | "country";
  q?: string;
}) {
  const [items, setItems] = useState(initialItems);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [offset, setOffset] = useState(initialItems.length);
  const [pending, startTransition] = useTransition();
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const loadingRef = useRef(false);

  useEffect(() => {
    setItems(initialItems);
    setHasMore(initialHasMore);
    setOffset(initialItems.length);
  }, [initialItems, initialHasMore, category, region, q]);

  const loadMore = useCallback(() => {
    if (!hasMore || loadingRef.current) return;
    loadingRef.current = true;
    startTransition(async () => {
      try {
        const page = await loadDiscoverPageAction({
          category,
          region,
          q,
          offset,
        });
        setItems((current) => {
          const seen = new Set(current.map((item) => item.id));
          const next = page.items.filter((item) => !seen.has(item.id));
          return [...current, ...next];
        });
        setHasMore(page.hasMore);
        setOffset(page.nextOffset);
      } finally {
        loadingRef.current = false;
      }
    });
  }, [category, hasMore, offset, q, region]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          loadMore();
        }
      },
      { rootMargin: "320px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loadMore]);

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
        {items.map((item) => (
          <TrendCard key={item.id} item={item} />
        ))}
      </div>
      <div ref={sentinelRef} className="h-8" aria-hidden />
      {pending ? (
        <p className="text-center text-sm text-muted-foreground">Loading more…</p>
      ) : null}
      {!hasMore && items.length > 0 ? (
        <p className="text-center text-sm text-muted-foreground">
          You’re caught up on this filter.
        </p>
      ) : null}
    </div>
  );
}
