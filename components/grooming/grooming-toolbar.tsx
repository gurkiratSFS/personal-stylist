"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useId } from "react";
import { X } from "lucide-react";

import {
  GroomingAnalyzeForm,
  type GroomingFacePhoto,
} from "@/components/grooming/grooming-analyze-form";
import {
  AppModalBody,
  AppModalHeader,
  AppModalShell,
} from "@/components/ui/app-modal";
import { Button } from "@/components/ui/button";

export function GroomingToolbar({
  visionReady,
  photos,
  hasSession,
}: {
  visionReady: boolean;
  photos: GroomingFacePhoto[];
  hasSession: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const open = searchParams.get("new") === "1";
  const titleId = useId();

  function openModal() {
    router.replace("/grooming?new=1", { scroll: false });
  }

  function closeModal() {
    router.replace("/grooming", { scroll: false });
  }

  return (
    <>
      <Button
        type="button"
        onClick={openModal}
        className="w-full sm:w-auto"
        disabled={!visionReady}
      >
        {hasSession ? "New analysis" : "Start grooming analysis"}
      </Button>

      <AppModalShell
        open={open}
        onClose={closeModal}
        labelledBy={titleId}
        closeLabel="Close grooming analysis dialog"
      >
        <AppModalHeader>
          <div>
            <p className="text-xs tracking-[0.18em] text-accent uppercase">
              Grooming studio
            </p>
            <h2
              id={titleId}
              className="mt-1 font-display text-2xl tracking-tight"
            >
              Clear face photo in. Barber-ready notes out.
            </h2>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-10 w-10 px-0"
            aria-label="Close"
            onClick={closeModal}
          >
            <X className="size-4" />
          </Button>
        </AppModalHeader>
        <AppModalBody>
          <GroomingAnalyzeForm photos={photos} visionReady={visionReady} />
        </AppModalBody>
      </AppModalShell>
    </>
  );
}
