"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";

import {
  listPendingCelebrationsAction,
  markCelebrationsSeenAction,
} from "@/app/growth/actions";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Celebration = {
  code: string;
  title: string;
  celebration: string;
};

export function CelebrationHost() {
  const [item, setItem] = useState<Celebration | null>(null);
  const [queue, setQueue] = useState<Celebration[]>([]);
  const [, startTransition] = useTransition();

  useEffect(() => {
    startTransition(async () => {
      try {
        const pending = await listPendingCelebrationsAction();
        if (pending.length > 0) {
          setItem(pending[0]!);
          setQueue(pending.slice(1));
        }
      } catch {
        // celebrations are best-effort
      }
    });
  }, []);

  function dismissCurrent() {
    if (!item) return;
    const code = item.code;
    startTransition(async () => {
      try {
        await markCelebrationsSeenAction([code]);
      } catch {
        // ignore
      }
    });
    const next = queue[0] ?? null;
    setQueue((q) => q.slice(1));
    setItem(next);
  }

  if (!item) return null;

  return (
    <div
      role="status"
      className="fixed right-4 bottom-4 z-50 max-w-sm rounded-[1.2rem] border border-border bg-card p-5 shadow-[0_24px_60px_-28px_rgba(15,23,42,0.55)]"
    >
      <p className="text-xs tracking-[0.18em] text-accent uppercase">
        Milestone
      </p>
      <h2 className="mt-2 font-display text-2xl tracking-tight">{item.title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{item.celebration}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          href="/habits/growth"
          className={cn(buttonVariants({ size: "sm" }))}
          onClick={dismissCurrent}
        >
          See your growth
        </Link>
        <button
          type="button"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          onClick={dismissCurrent}
        >
          {queue.length > 0 ? "Next" : "Close"}
        </button>
      </div>
    </div>
  );
}
