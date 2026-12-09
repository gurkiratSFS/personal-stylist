"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useId } from "react";
import { X } from "lucide-react";

import {
  ColorAnalyzeForm,
  type ColorFacePhoto,
} from "@/components/color/color-analyze-form";
import {
  AppModalBody,
  AppModalHeader,
  AppModalShell,
} from "@/components/ui/app-modal";
import { Button } from "@/components/ui/button";

export function ColorToolbar({
  visionReady,
  photos,
  hasProfile,
}: {
  visionReady: boolean;
  photos: ColorFacePhoto[];
  hasProfile: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const open = searchParams.get("new") === "1";
  const titleId = useId();

  function openModal() {
    router.replace("/color?new=1", { scroll: false });
  }

  function closeModal() {
    router.replace("/color", { scroll: false });
  }

  return (
    <>
      <Button type="button" onClick={openModal} className="w-full sm:w-auto">
        {hasProfile ? "Re-analyze colors" : "Find my colors"}
      </Button>

      <AppModalShell
        open={open}
        onClose={closeModal}
        labelledBy={titleId}
        closeLabel="Close color analysis dialog"
      >
        <AppModalHeader>
          <div>
            <p className="text-xs tracking-[0.18em] text-accent uppercase">
              Your colors
            </p>
            <h2
              id={titleId}
              className="mt-1 font-display text-2xl tracking-tight"
            >
              Find the colors that suit you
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
          <ColorAnalyzeForm photos={photos} visionReady={visionReady} />
        </AppModalBody>
      </AppModalShell>
    </>
  );
}
