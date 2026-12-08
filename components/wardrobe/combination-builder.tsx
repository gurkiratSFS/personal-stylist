"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";

import {
  createCombinationAction,
  generateLookPreviewAction,
  type WardrobeActionState,
} from "@/app/wardrobe/actions";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  WARDROBE_CATEGORIES,
  WARDROBE_OCCASIONS,
  labelFor,
  slotForCategory,
  slotsConflict,
} from "@/lib/wardrobe/options";

const initial: WardrobeActionState = { error: null, message: null };

type ReadyItem = {
  id: string;
  name: string | null;
  category: string | null;
  signedUrl: string | null;
};

export function CombinationBuilder({
  items,
  visionReady,
}: {
  items: ReadyItem[];
  visionReady: boolean;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [filter, setFilter] = useState("all");
  const [hint, setHint] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [previewing, setPreviewing] = useState(false);
  const previewStarted = useRef<string | null>(null);
  const [state, formAction, pending] = useActionState(
    createCombinationAction,
    initial,
  );

  const itemsById = useMemo(
    () => new Map(items.map((item) => [item.id, item])),
    [items],
  );

  const visible = useMemo(() => {
    if (filter === "all") return items;
    return items.filter((item) => item.category === filter);
  }, [filter, items]);

  const selectedItems = selected
    .map((id) => itemsById.get(id))
    .filter((item): item is ReadyItem => Boolean(item));

  useEffect(() => {
    if (!state.combinationId || state.error) return;
    const combinationId = state.combinationId;
    if (previewStarted.current === combinationId) return;
    previewStarted.current = combinationId;
    router.refresh();
    if (!visionReady) return;

    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setPreviewing(true);
      setPreviewError(null);
      setPreviewUrl(null);
    });
    void generateLookPreviewAction(combinationId).then((result) => {
      if (previewStarted.current !== combinationId) return;
      setPreviewing(false);
      if (result.error) {
        setPreviewError(result.error);
        return;
      }
      setPreviewUrl(result.previewUrl);
      router.refresh();
    });
    return () => {
      cancelled = true;
    };
  }, [state.combinationId, state.error, router, visionReady]);

  function toggle(id: string) {
    setHint(null);
    setSelected((prev) => {
      if (prev.includes(id)) {
        return prev.filter((value) => value !== id);
      }

      const nextItem = itemsById.get(id);
      const nextSlot = slotForCategory(nextItem?.category);
      for (const selectedId of prev) {
        const current = itemsById.get(selectedId);
        const currentSlot = slotForCategory(current?.category);
        if (slotsConflict(nextSlot, currentSlot)) {
          setHint(
            nextSlot === currentSlot
              ? `You already picked a ${current?.category?.replaceAll("_", " ") || "similar"} piece. Swap it out first.`
              : "That piece doesn’t work with a dress already in this look.",
          );
          return prev;
        }
      }
      return [...prev, id];
    });
  }

  if (items.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Add ready wardrobe items before building a combination.
      </p>
    );
  }

  return (
    <form action={formAction} className="overflow-hidden rounded-[1.5rem] border border-border">
      <div className="space-y-4 border-b border-border bg-background p-4 sm:p-5">
        <div>
          <h3 className="font-display text-xl tracking-tight">Build a look</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Filter the closet, pin pieces up here, then save. We’ll draw a mannequin
            in your tone and proportions wearing them.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="combo_title">Title</Label>
            <input
              id="combo_title"
              name="title"
              required
              className="h-11 w-full rounded-lg border border-input bg-transparent px-3 text-sm"
              placeholder="Weekend brunch"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="combo_occasion">Occasion</Label>
            <select
              id="combo_occasion"
              name="occasion"
              className="h-11 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm"
              defaultValue=""
            >
              <option value="">Unspecified</option>
              {WARDROBE_OCCASIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs tracking-wide text-muted-foreground uppercase">
            In this look
          </p>
          {selectedItems.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nothing selected yet. A top, a bottom, and shoes is a good start.
            </p>
          ) : (
            <ul className="flex gap-2 overflow-x-auto pb-1">
              {selectedItems.map((item) => (
                <li key={item.id} className="w-16 shrink-0">
                  <div className="relative h-16 overflow-hidden rounded-lg border border-accent bg-mist">
                    {item.signedUrl ? (
                      <Image
                        src={item.signedUrl}
                        alt={item.name || "Selected piece"}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    ) : null}
                    <button
                      type="button"
                      aria-label={`Remove ${item.name || "piece"}`}
                      onClick={() => toggle(item.id)}
                      className="absolute top-1 right-1 rounded-full bg-ink/70 p-0.5 text-white"
                    >
                      <X className="size-3" />
                    </button>
                  </div>
                  <p className="mt-1 truncate text-[10px] text-muted-foreground">
                    {item.name || labelFor(WARDROBE_CATEGORIES, item.category) || "Piece"}
                  </p>
                  <input type="hidden" name="item_ids" value={item.id} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex gap-2 overflow-x-auto">
          <FilterChip active={filter === "all"} label="All" onClick={() => setFilter("all")} />
          {WARDROBE_CATEGORIES.map((option) => (
            <FilterChip
              key={option.value}
              active={filter === option.value}
              label={option.label}
              onClick={() => setFilter(option.value)}
            />
          ))}
        </div>
        {hint ? (
          <p className="text-sm text-muted-foreground" role="status">
            {hint}
          </p>
        ) : null}
      </div>

      <div className="max-h-80 overflow-y-auto p-4 sm:p-5">
        {visible.length === 0 ? (
          <p className="text-sm text-muted-foreground">No pieces in this category.</p>
        ) : (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
            {visible.map((item) => {
              const active = selected.includes(item.id);
              const itemSlot = slotForCategory(item.category);
              const blocked =
                !active &&
                selected.some((selectedId) => {
                  const current = itemsById.get(selectedId);
                  return slotsConflict(itemSlot, slotForCategory(current?.category));
                });

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggle(item.id)}
                  disabled={blocked}
                  title={blocked ? "Conflicts with a piece already in this look" : undefined}
                  className={`overflow-hidden rounded-lg border text-left transition-colors ${
                    active
                      ? "border-accent ring-1 ring-accent"
                      : blocked
                        ? "cursor-not-allowed border-border opacity-40"
                        : "border-border hover:border-accent/40"
                  }`}
                >
                  <div className="relative aspect-square bg-mist">
                    {item.signedUrl ? (
                      <Image
                        src={item.signedUrl}
                        alt={item.name || "Item"}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    ) : null}
                  </div>
                  <p className="truncate px-1.5 py-1 text-[11px]">
                    {item.name || "Untitled"}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-4 sm:px-5">
        <p className="text-sm text-muted-foreground">
          {selected.length === 0
            ? "Select pieces to save this look."
            : `${selected.length} piece${selected.length === 1 ? "" : "s"} selected`}
        </p>
        <Button type="submit" disabled={pending || selected.length === 0}>
          {pending ? "Saving…" : "Save look"}
        </Button>
      </div>

      {state.error ? (
        <p className="px-4 pb-4 text-sm text-destructive sm:px-5">{state.error}</p>
      ) : null}
      {state.message ? (
        <p className="px-4 pb-2 text-sm text-muted-foreground sm:px-5">{state.message}</p>
      ) : null}
      {previewing ? (
        <p className="px-4 pb-4 text-sm text-muted-foreground sm:px-5">
          Dressing a mannequin in your tone and proportions…
        </p>
      ) : null}
      {previewError ? (
        <p className="px-4 pb-4 text-sm text-destructive sm:px-5">{previewError}</p>
      ) : null}
      {previewUrl ? (
        <div className="px-4 pb-5 sm:px-5">
          <p className="mb-2 text-sm text-muted-foreground">
            Try-on saved. It will show on this look and on the calendar.
          </p>
          <div className="relative mx-auto aspect-[3/4] max-w-xs overflow-hidden rounded-2xl border border-border bg-mist">
            <Image
              src={previewUrl}
              alt="Mannequin wearing this look"
              fill
              unoptimized
              className="object-cover"
            />
          </div>
        </div>
      ) : null}
    </form>
  );
}

function FilterChip({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full border px-3 py-1.5 text-xs transition-colors ${
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border text-muted-foreground hover:border-accent/40"
      }`}
    >
      {label}
    </button>
  );
}
