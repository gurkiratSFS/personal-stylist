"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useId } from "react";
import { X } from "lucide-react";

import { WardrobeItemUploader } from "@/components/wardrobe/item-uploader";
import {
  AppModalBody,
  AppModalHeader,
  AppModalShell,
} from "@/components/ui/app-modal";
import { Button } from "@/components/ui/button";

export function WardrobeToolbar({ visionReady }: { visionReady: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const open = searchParams.get("new") === "1";
  const titleId = useId();

  function openModal() {
    router.replace("/wardrobe?new=1", { scroll: false });
  }

  function closeModal() {
    router.replace("/wardrobe", { scroll: false });
  }

  return (
    <>
      <Button type="button" onClick={openModal} className="w-full sm:w-auto">
        Add a piece
      </Button>

      <AppModalShell
        open={open}
        onClose={closeModal}
        labelledBy={titleId}
        closeLabel="Close add item dialog"
      >
        <AppModalHeader>
          <div>
            <p className="text-xs tracking-[0.18em] text-accent uppercase">
              Digital wardrobe
            </p>
            <h2
              id={titleId}
              className="mt-1 font-display text-2xl tracking-tight"
            >
              Add clothing pieces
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
          <WardrobeItemUploader
            visionReady={visionReady}
            onComplete={closeModal}
          />
        </AppModalBody>
      </AppModalShell>
    </>
  );
}
