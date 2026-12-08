"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { deleteOutfitAction } from "@/app/outfits/actions";
import { Button } from "@/components/ui/button";

export function AnalysisHistoryGrid({
  items,
}: {
  items: Array<{
    id: string;
    outfitId: string;
    title: string;
    signedUrl: string | null;
    score: number;
    confidence: string;
  }>;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  return (
    <div className="space-y-4">
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <article
            key={item.id}
            className="overflow-hidden rounded-[1.3rem] border border-border bg-card"
          >
            <Link href={`/analyze/${item.id}`} className="block">
              <div className="relative h-48 bg-mist">
                {item.signedUrl ? (
                  <Image
                    src={item.signedUrl}
                    alt={item.title}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                ) : null}
              </div>
              <div className="space-y-1 p-4 pb-2">
                <h2 className="font-display text-xl tracking-tight">{item.title}</h2>
                <p className="text-sm text-muted-foreground">
                  {item.score.toFixed(1)}/10 · {item.confidence}
                </p>
              </div>
            </Link>
            <div className="px-4 pb-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={pendingId === item.outfitId}
                onClick={() => {
                  if (!window.confirm(`Delete “${item.title}” and its report?`)) return;
                  setError(null);
                  setPendingId(item.outfitId);
                  startTransition(async () => {
                    const result = await deleteOutfitAction(item.outfitId);
                    setPendingId(null);
                    if (result.error) {
                      setError(result.error);
                      return;
                    }
                    router.refresh();
                  });
                }}
              >
                {pendingId === item.outfitId ? "Deleting…" : "Delete report"}
              </Button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
