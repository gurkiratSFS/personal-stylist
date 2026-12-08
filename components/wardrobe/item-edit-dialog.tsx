"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useState } from "react";
import { X } from "lucide-react";

import { WardrobeItemEditForm } from "@/components/wardrobe/item-edit-form";
import { PhotoViewer } from "@/components/photos/photo-viewer";
import { Button } from "@/components/ui/button";

type EditableItem = {
  id: string;
  name: string | null;
  category: string | null;
  color: string | null;
  brand: string | null;
  status: string;
  consent_ai_processing: string;
  signedUrl: string | null;
  attributes: Array<{ attribute_key: string; attribute_value: string }>;
};

export function WardrobeItemEditDialog({
  item,
  visionReady,
  categoryFilter,
}: {
  item: EditableItem;
  visionReady: boolean;
  categoryFilter?: string;
}) {
  const router = useRouter();
  const titleId = useId();
  const [viewerOpen, setViewerOpen] = useState(false);

  const close = useCallback(() => {
    const href = categoryFilter
      ? `/wardrobe?category=${encodeURIComponent(categoryFilter)}`
      : "/wardrobe";
    router.replace(href, { scroll: false });
  }, [router, categoryFilter]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [close]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <button
        type="button"
        className="absolute inset-0 bg-ink/50"
        aria-label="Close edit dialog"
        onClick={close}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[1.5rem] border border-border bg-background shadow-xl sm:rounded-[1.5rem]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
          <div>
            <p className="text-xs tracking-[0.18em] text-accent uppercase">
              Closet
            </p>
            <h2 id={titleId} className="mt-1 font-display text-2xl tracking-tight">
              {item.name || "Edit piece"}
            </h2>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-10 w-10 px-0"
            aria-label="Close"
            onClick={close}
          >
            <X className="size-4" />
          </Button>
        </div>
        <div className="space-y-5 overflow-y-auto px-5 py-5">
          {item.signedUrl ? (
            <button
              type="button"
              className="relative block h-56 w-full overflow-hidden rounded-xl"
              onClick={() => setViewerOpen(true)}
            >
              <Image
                src={item.signedUrl}
                alt={item.name || "Wardrobe item"}
                fill
                unoptimized
                className="object-cover"
              />
              <span className="absolute inset-x-0 bottom-0 bg-ink/55 px-3 py-2 text-left text-xs text-white">
                Click to preview and zoom
              </span>
            </button>
          ) : null}
          {item.attributes.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {item.attributes.map((attr) => (
                <li
                  key={`${attr.attribute_key}:${attr.attribute_value}`}
                  className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground"
                >
                  {attr.attribute_key}: {attr.attribute_value}
                </li>
              ))}
            </ul>
          ) : null}
          <WardrobeItemEditForm
            item={item}
            visionReady={visionReady}
            onSaved={close}
          />
        </div>
      </div>
      {viewerOpen && item.signedUrl ? (
        <PhotoViewer
          src={item.signedUrl}
          alt={item.name || "Wardrobe item"}
          open
          onClose={() => setViewerOpen(false)}
        />
      ) : null}
    </div>
  );
}
