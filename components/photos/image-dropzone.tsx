"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";
import { ImagePlus } from "lucide-react";

import { cn } from "@/lib/utils";

export function ImageDropzone({
  id,
  disabled = false,
  busy = false,
  previewUrl,
  previewAlt,
  emptyLabel = "Drag a photo here, or click to choose",
  hint = "JPEG, PNG, or WebP up to 8 MB.",
  onFile,
  onPreview,
}: {
  id?: string;
  disabled?: boolean;
  busy?: boolean;
  previewUrl?: string | null;
  previewAlt: string;
  emptyLabel?: string;
  hint?: string;
  onFile: (file: File) => void;
  onPreview?: () => void;
}) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const locked = disabled || busy;

  function takeFile(file: File | undefined) {
    if (!file || locked) return;
    onFile(file);
  }

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={locked}
        className="sr-only"
        onChange={(event) => {
          takeFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      <div
        onDragOver={(event) => {
          event.preventDefault();
          if (!locked) setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragOver(false);
          takeFile(event.dataTransfer.files?.[0]);
        }}
        className={cn(
          "overflow-hidden rounded-xl border border-dashed transition-colors",
          dragOver ? "border-accent bg-mist" : "border-border",
          locked && "opacity-60",
        )}
      >
        {previewUrl ? (
          <button
            type="button"
            className="relative block h-48 w-full text-left"
            onClick={() => onPreview?.()}
          >
            <Image
              src={previewUrl}
              alt={previewAlt}
              fill
              unoptimized
              className="object-cover"
            />
            <span className="absolute inset-x-0 bottom-0 bg-ink/55 px-3 py-2 text-left text-xs text-white">
              Click to preview and zoom
            </span>
          </button>
        ) : (
          <button
            type="button"
            disabled={locked}
            onClick={() => inputRef.current?.click()}
            className="flex h-36 w-full flex-col items-center justify-center gap-2 px-4 text-sm text-muted-foreground"
          >
            <ImagePlus className="size-5" />
            <span>{busy ? "Uploading…" : emptyLabel}</span>
          </button>
        )}
      </div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">{hint}</p>
        {previewUrl ? (
          <button
            type="button"
            disabled={locked}
            className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            onClick={() => inputRef.current?.click()}
          >
            {busy ? "Uploading…" : "Replace image"}
          </button>
        ) : null}
      </div>
    </div>
  );
}
