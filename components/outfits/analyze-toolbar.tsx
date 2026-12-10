"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { X } from "lucide-react";

import { getOutfitAnalysisPreview } from "@/app/outfits/actions";
import { JobPoller } from "@/components/outfits/job-poller";
import { OutfitUploader } from "@/components/outfits/outfit-uploader";
import {
  AppModalBody,
  AppModalHeader,
  AppModalShell,
} from "@/components/ui/app-modal";
import { Button, buttonVariants } from "@/components/ui/button";
import { useQueryModal } from "@/hooks/use-query-modal";
import { cn } from "@/lib/utils";

type Phase =
  | { kind: "form" }
  | { kind: "polling"; jobId: string; imageSrc: string | null }
  | {
      kind: "done";
      analysisId: string;
      summary: string;
      overallScore: number;
      confidence: string;
      strengths: string[];
      improvements: string[];
    }
  | { kind: "preview-error"; analysisId: string; message: string };

export function AnalyzeToolbar({
  visionReady,
  activeJobId = null,
  activeJobImageSrc = null,
}: {
  visionReady: boolean;
  activeJobId?: string | null;
  activeJobImageSrc?: string | null;
}) {
  const router = useRouter();
  const { open, openModal: openQueryModal, closeModal: closeQueryModal } =
    useQueryModal();
  const [phase, setPhase] = useState<Phase>({ kind: "form" });
  const pollingImageRef = useRef<string | null>(null);
  const titleId = useId();
  const bootstrappedRef = useRef(false);

  useEffect(() => {
    if (!open || !visionReady || bootstrappedRef.current) return;
    bootstrappedRef.current = true;
    if (activeJobId) {
      pollingImageRef.current = activeJobImageSrc;
      setPhase({
        kind: "polling",
        jobId: activeJobId,
        imageSrc: activeJobImageSrc,
      });
    } else {
      setPhase({ kind: "form" });
    }
  }, [open, visionReady, activeJobId, activeJobImageSrc]);

  function closeModal() {
    bootstrappedRef.current = false;
    setPhase({ kind: "form" });
    pollingImageRef.current = null;
    closeQueryModal();
    router.refresh();
  }

  function openModal() {
    if (!visionReady) return;
    if (activeJobId) {
      pollingImageRef.current = activeJobImageSrc;
      setPhase({
        kind: "polling",
        jobId: activeJobId,
        imageSrc: activeJobImageSrc,
      });
    } else {
      setPhase({ kind: "form" });
    }
    bootstrappedRef.current = true;
    openQueryModal();
  }

  function handleJobStarted(jobId: string, imageSrc: string | null) {
    pollingImageRef.current = imageSrc;
    setPhase({ kind: "polling", jobId, imageSrc });
  }

  async function handleSucceeded(analysisId: string) {
    try {
      const preview = await getOutfitAnalysisPreview(analysisId);
      setPhase({
        kind: "done",
        analysisId: preview.analysisId,
        summary: preview.summary,
        overallScore: preview.overallScore,
        confidence: preview.confidence,
        strengths: preview.strengths,
        improvements: preview.improvements,
      });
      router.refresh();
    } catch (error) {
      setPhase({
        kind: "preview-error",
        analysisId,
        message:
          error instanceof Error
            ? error.message
            : "Couldn’t load the preview. Open the full report instead.",
      });
      router.refresh();
    }
  }

  const heading =
    phase.kind === "polling"
      ? "Analyzing your look"
      : phase.kind === "done" || phase.kind === "preview-error"
        ? "Analysis ready"
        : "Analyze an outfit";

  const eyebrow =
    phase.kind === "polling"
      ? "In progress"
      : phase.kind === "done" || phase.kind === "preview-error"
        ? "Insights"
        : "New analysis";

  return (
    <>
      {visionReady ? (
        <Button type="button" onClick={openModal} className="w-full sm:w-auto">
          {activeJobId ? "View analysis progress" : "New analysis"}
        </Button>
      ) : null}

      <AppModalShell
        open={open}
        onClose={closeModal}
        labelledBy={titleId}
        closeLabel="Close analyze dialog"
      >
        <AppModalHeader>
          <div>
            <p className="text-xs tracking-[0.18em] text-accent uppercase">
              {eyebrow}
            </p>
            <h2
              id={titleId}
              className="mt-1 font-display text-2xl tracking-tight"
            >
              {heading}
            </h2>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-10 w-10 shrink-0 px-0"
            aria-label="Close"
            onClick={closeModal}
          >
            <X className="size-4" />
          </Button>
        </AppModalHeader>
        <AppModalBody>
          {phase.kind === "form" ? (
            <OutfitUploader
              visionReady={visionReady}
              onJobStarted={handleJobStarted}
            />
          ) : null}

          {phase.kind === "polling" ? (
            <JobPoller
              jobId={phase.jobId}
              imageSrc={phase.imageSrc}
              redirectOnSuccess={false}
              compact
              onSucceeded={handleSucceeded}
              onJobChanged={(nextJobId) =>
                setPhase({
                  kind: "polling",
                  jobId: nextJobId,
                  imageSrc: phase.imageSrc,
                })
              }
            />
          ) : null}

          {phase.kind === "done" ? (
            <div className="space-y-5">
              <div className="rounded-[1.2rem] border border-border bg-mist/70 px-4 py-4">
                <p className="text-sm text-muted-foreground">
                  Score{" "}
                  <span className="font-medium text-foreground">
                    {phase.overallScore.toFixed(1)}/10
                  </span>
                  {" · "}
                  <span className="capitalize">{phase.confidence}</span>{" "}
                  confidence
                </p>
                <p className="mt-3 text-base text-foreground">{phase.summary}</p>
              </div>

              {phase.strengths.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-xs tracking-[0.14em] text-accent uppercase">
                    Working well
                  </p>
                  <ul className="space-y-1.5 text-sm text-muted-foreground">
                    {phase.strengths.map((item) => (
                      <li key={item}>· {item}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {phase.improvements.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-xs tracking-[0.14em] text-accent uppercase">
                    Next tweaks
                  </p>
                  <ul className="space-y-1.5 text-sm text-muted-foreground">
                    {phase.improvements.map((item) => (
                      <li key={item}>· {item}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="flex flex-wrap gap-3">
                <Link
                  href={`/analyze/${phase.analysisId}`}
                  className={cn(buttonVariants())}
                  onClick={closeModal}
                >
                  View full report
                </Link>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setPhase({ kind: "form" });
                  }}
                >
                  Analyze another
                </Button>
              </div>
            </div>
          ) : null}

          {phase.kind === "preview-error" ? (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">{phase.message}</p>
              <Link
                href={`/analyze/${phase.analysisId}`}
                className={cn(buttonVariants())}
                onClick={closeModal}
              >
                View full report
              </Link>
            </div>
          ) : null}
        </AppModalBody>
      </AppModalShell>
    </>
  );
}
