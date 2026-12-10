"use client";

import { useState, useTransition } from "react";

import { createShareCardAction } from "@/app/growth/actions";
import { buttonVariants } from "@/components/ui/button";
import type { ShareCardKind, ShareCardPayload } from "@/lib/growth/types";
import { cn } from "@/lib/utils";

export function ShareCardButton({
  kind,
  payload,
  label = "Share card",
  className,
}: {
  kind: ShareCardKind;
  payload: ShareCardPayload;
  label?: string;
  className?: string;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [url, setUrl] = useState<string | null>(null);

  return (
    <div className={cn("space-y-2", className)}>
      <button
        type="button"
        disabled={pending}
        className={cn(buttonVariants({ variant: "outline" }))}
        onClick={() => {
          setError(null);
          startTransition(async () => {
            const result = await createShareCardAction(kind, payload);
            if (result.error) {
              setError(result.error);
              return;
            }
            if (result.shareUrl) {
              setUrl(result.shareUrl);
              const absolute = `${window.location.origin}${result.shareUrl}`;
              try {
                await navigator.clipboard.writeText(absolute);
              } catch {
                // clipboard may be blocked
              }
            }
          });
        }}
      >
        {pending ? "Creating…" : label}
      </button>
      {url ? (
        <p className="text-sm text-muted-foreground">
          Link ready{" "}
          <a href={url} className="underline" target="_blank" rel="noreferrer">
            {url}
          </a>
          {" · "}copied when possible
        </p>
      ) : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
