"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

import {
  pollGroomingJob,
  retryGroomingJobAction,
} from "@/app/grooming/actions";
import { ReportSkeleton } from "@/components/outfits/report-skeleton";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function GroomingJobPoller({ jobId }: { jobId: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [errorTitle, setErrorTitle] = useState("Grooming didn’t finish");
  const [retryable, setRetryable] = useState(true);
  const [status, setStatus] = useState("queued");
  const [retryError, setRetryError] = useState<string | null>(null);
  const [isRetrying, startRetry] = useTransition();

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    async function tick() {
      try {
        const result = await pollGroomingJob(jobId);
        if (cancelled) return;
        setStatus(result.status);

        if (result.status === "succeeded") {
          router.replace(
            result.sessionId
              ? `/grooming/results/${result.sessionId}`
              : "/grooming/results",
          );
          return;
        }

        if (result.status === "failed") {
          setError(
            result.error ||
              "We couldn’t finish this grooming job. Please try again.",
          );
          setErrorTitle(result.errorTitle || "Grooming didn’t finish");
          setRetryable(result.retryable ?? true);
          return;
        }

        timer = setTimeout(tick, 1500);
      } catch {
        if (cancelled) return;
        setErrorTitle("Connection issue");
        setError("We couldn’t check job status. Please try again.");
        setRetryable(true);
      }
    }

    void tick();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [jobId, router]);

  function onRetry() {
    setRetryError(null);
    startRetry(async () => {
      const result = await retryGroomingJobAction(jobId);
      if (result.error || !result.jobId) {
        setRetryError(result.error || "Could not restart this job.");
        return;
      }
      router.replace(`/grooming/pending/${result.jobId}`);
    });
  }

  if (error) {
    return (
      <div className="space-y-4 rounded-[1.4rem] border border-border bg-card p-6">
        <h1 className="font-display text-2xl tracking-tight">{errorTitle}</h1>
        <p className="text-sm text-muted-foreground">{error}</p>
        {retryError ? (
          <p className="text-sm text-destructive">{retryError}</p>
        ) : null}
        <div className="flex flex-wrap gap-3">
          {retryable ? (
            <Button type="button" onClick={onRetry} disabled={isRetrying}>
              {isRetrying ? "Retrying…" : "Retry"}
            </Button>
          ) : null}
          <Link
            href="/grooming?new=1"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            Back to analyze
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Status: {status}. You can leave this page — progress continues.
      </p>
      <ReportSkeleton />
    </div>
  );
}
