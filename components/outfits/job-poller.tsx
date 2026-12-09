"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

import {
  abandonStuckOutfitJob,
  pollOutfitJob,
  retryOutfitAnalysisAction,
} from "@/app/outfits/actions";
import { AnalysisScanStage } from "@/components/outfits/analysis-scan-stage";
import { ReportSkeleton } from "@/components/outfits/report-skeleton";
import { Button, buttonVariants } from "@/components/ui/button";
import { toUserFacingAnalysisErrorDetails } from "@/lib/outfits/errors";
import { cn } from "@/lib/utils";

/** Stop infinite scan UX when the job never leaves queued/running. */
const STUCK_POLL_MS = 25_000;

export function JobPoller({
  jobId,
  redirectOnSuccess = true,
  onSucceeded,
  onJobChanged,
  compact = false,
  imageSrc = null,
}: {
  jobId: string;
  redirectOnSuccess?: boolean;
  onSucceeded?: (analysisId: string) => void;
  onJobChanged?: (jobId: string) => void;
  compact?: boolean;
  imageSrc?: string | null;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [errorTitle, setErrorTitle] = useState("Analysis didn’t finish");
  const [retryable, setRetryable] = useState(true);
  const [status, setStatus] = useState("queued");
  const [retryError, setRetryError] = useState<string | null>(null);
  const [isRetrying, startRetry] = useTransition();
  const onSucceededRef = useRef(onSucceeded);
  const onJobChangedRef = useRef(onJobChanged);
  const startedAtRef = useRef(Date.now());

  useEffect(() => {
    onSucceededRef.current = onSucceeded;
  }, [onSucceeded]);

  useEffect(() => {
    onJobChangedRef.current = onJobChanged;
  }, [onJobChanged]);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    startedAtRef.current = Date.now();
    setError(null);
    setRetryError(null);
    setStatus("queued");

    async function markTimedOut() {
      const details = toUserFacingAnalysisErrorDetails("analysis_timed_out");
      setErrorTitle(details.title);
      setError(details.message);
      setRetryable(details.retryable);
      void abandonStuckOutfitJob(jobId).then(() => {
        router.refresh();
      });
    }

    async function tick() {
      try {
        const result = await pollOutfitJob(jobId);
        if (cancelled) return;
        setStatus(result.status);

        if (result.status === "succeeded" && result.analysisId) {
          if (onSucceededRef.current) {
            onSucceededRef.current(result.analysisId);
          } else if (redirectOnSuccess) {
            router.replace(`/analyze/${result.analysisId}`);
          } else {
            router.refresh();
          }
          return;
        }

        if (result.status === "failed") {
          setError(
            result.error ||
              "We couldn’t finish this analysis right now. Please try again in a moment.",
          );
          setErrorTitle(result.errorTitle || "Analysis didn’t finish");
          setRetryable(result.retryable ?? true);
          return;
        }

        if (Date.now() - startedAtRef.current >= STUCK_POLL_MS) {
          await markTimedOut();
          return;
        }

        timer = setTimeout(tick, 1500);
      } catch {
        if (cancelled) return;
        setErrorTitle("Connection issue");
        setError(
          "We couldn’t check analysis status. Please try again in a moment.",
        );
        setRetryable(true);
      }
    }

    void tick();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [jobId, redirectOnSuccess, router]);

  function onRetry() {
    setRetryError(null);
    startRetry(async () => {
      const result = await retryOutfitAnalysisAction(jobId);
      if (result.error || !result.jobId) {
        setRetryError(
          result.error ||
            "We couldn’t restart this analysis. Please try again shortly.",
        );
        return;
      }
      if (onJobChangedRef.current) {
        onJobChangedRef.current(result.jobId);
        return;
      }
      router.replace(`/analyze/pending/${result.jobId}`);
    });
  }

  if (error) {
    return (
      <div className="space-y-4">
        {compact && imageSrc ? (
          <div className="relative overflow-hidden rounded-[1.3rem] border border-border">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageSrc}
              alt=""
              className="aspect-[4/5] w-full object-cover opacity-45 sm:aspect-[5/6]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-transparent" />
          </div>
        ) : null}
        <div
          className={cn(
            "rounded-[1.4rem] border border-border bg-card",
            compact ? "px-4 py-5" : "px-6 py-8",
          )}
        >
          <p className="text-xs tracking-[0.18em] text-accent uppercase">
            Analysis paused
          </p>
          <h2
            className={cn(
              "mt-3 font-display tracking-tight",
              compact ? "text-2xl" : "text-3xl",
            )}
          >
            {errorTitle}
          </h2>
          <p className="mt-3 text-muted-foreground">{error}</p>
          <p className="mt-4 text-sm text-muted-foreground">
            Your photo is still saved privately.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {retryable ? (
              <Button type="button" disabled={isRetrying} onClick={onRetry}>
                {isRetrying ? "Retrying…" : "Try again"}
              </Button>
            ) : null}
            {!compact ? (
              <Link
                href="/analyze"
                className={cn(buttonVariants({ variant: "outline" }))}
              >
                Back to analyzer
              </Link>
            ) : null}
          </div>
          {retryError ? (
            <p className="mt-3 text-sm text-destructive" role="alert">
              {retryError}
            </p>
          ) : null}
        </div>
      </div>
    );
  }

  if (compact) {
    return <AnalysisScanStage imageSrc={imageSrc} status={status} />;
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2 rounded-[1.2rem] border border-border bg-mist/70 px-5 py-4">
        <p className="text-sm text-muted-foreground">
          Status:{" "}
          <span className="font-medium text-foreground capitalize">{status}</span>
          . This usually takes a few seconds.
        </p>
        <p className="text-sm text-muted-foreground">
          You can leave this screen anytime. Analysis continues in the
          background, and the report will appear under Recent and Uploads when
          it’s done.
        </p>
        <Link
          href="/analyze"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
        >
          Leave and keep working
        </Link>
      </div>
      {imageSrc ? (
        <AnalysisScanStage imageSrc={imageSrc} status={status} />
      ) : (
        <ReportSkeleton />
      )}
    </div>
  );
}
