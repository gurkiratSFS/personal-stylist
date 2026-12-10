"use client";

import { useState } from "react";

import { PhotoViewer } from "@/components/photos/photo-viewer";
import { cn } from "@/lib/utils";

export function ChatImageGrid({
  images,
  className,
  tone = "neutral",
}: {
  images: Array<{ id: string; url: string; alt?: string }>;
  className?: string;
  tone?: "neutral" | "user";
}) {
  const [viewer, setViewer] = useState<{ src: string; alt: string } | null>(
    null,
  );

  if (!images.length) return null;

  return (
    <>
      <div className={cn("mt-2 flex flex-wrap gap-2", className)}>
        {images.map((image) => (
          <button
            key={image.id}
            type="button"
            onClick={() =>
              setViewer({
                src: image.url,
                alt: image.alt || "Chat image",
              })
            }
            className={cn(
              "relative block size-28 overflow-hidden rounded-xl ring-1 sm:size-32",
              tone === "user"
                ? "bg-primary-foreground/10 ring-primary-foreground/25"
                : "bg-background ring-border",
            )}
            aria-label={`View ${image.alt || "image"}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={image.url}
              alt={image.alt || "Chat image"}
              className="h-full w-full object-contain"
            />
          </button>
        ))}
      </div>
      {viewer ? (
        <PhotoViewer
          src={viewer.src}
          alt={viewer.alt}
          open
          onClose={() => setViewer(null)}
        />
      ) : null}
    </>
  );
}
