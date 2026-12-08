"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { startGroomingPreviewAction } from "@/app/grooming/actions";
import { Button } from "@/components/ui/button";

export function PreviewGenerateButton({
  suggestionId,
}: {
  suggestionId: string;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={pending}
        onClick={() => {
          setError(null);
          startTransition(async () => {
            const result = await startGroomingPreviewAction(suggestionId);
            if (result.error || !result.jobId) {
              setError(result.error || "Could not start preview.");
              return;
            }
            router.push(`/grooming/pending/${result.jobId}`);
          });
        }}
      >
        {pending ? "Starting…" : "Generate simulation"}
      </Button>
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}
