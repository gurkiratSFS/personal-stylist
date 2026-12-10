"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState, useTransition } from "react";
import { Heart, Sparkles, X } from "lucide-react";

import {
  deleteCombinationAction,
  generateLookPreviewAction,
  toggleFavoriteCombinationAction,
  type WardrobeActionState,
} from "@/app/wardrobe/actions";
import {
  AppModalBody,
  AppModalHeader,
  AppModalShell,
} from "@/components/ui/app-modal";
import { Button } from "@/components/ui/button";
import { DeleteIconButton } from "@/components/ui/delete-icon-button";
import { labelFor, WARDROBE_OCCASIONS } from "@/lib/wardrobe/options";
import { cn } from "@/lib/utils";

const initial: WardrobeActionState = { error: null, message: null };

type ComboItem = {
  id: string;
  name: string | null;
  signedUrl: string | null;
};

type Combo = {
  id: string;
  title: string;
  occasion: string | null;
  notes: string | null;
  is_favorite: boolean;
  source: string;
  previewUrl?: string | null;
  items: Array<ComboItem | null>;
};

type PendingAction = {
  comboId: string;
  kind: "tryOn" | "favorite" | "discard";
};

export function CombinationList({
  combinations,
  visionReady,
}: {
  combinations: Combo[];
  visionReady: boolean;
}) {
  const router = useRouter();
  const titleId = useId();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [previewOverride, setPreviewOverride] = useState<Record<string, string>>(
    {},
  );
  const [previewError, setPreviewError] = useState<Record<string, string>>({});
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [, startTransition] = useTransition();

  const selected = combinations.find((combo) => combo.id === selectedId) ?? null;

  function isBusy(comboId: string, kind: PendingAction["kind"]) {
    return (
      pendingAction?.comboId === comboId && pendingAction.kind === kind
    );
  }

  useEffect(() => {
    if (!selected) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedId(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selected]);

  if (combinations.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No combinations yet. Build one manually or generate outfits from your closet.
      </p>
    );
  }

  function previewFor(combo: Combo) {
    return previewOverride[combo.id] || combo.previewUrl || null;
  }

  function createTryOn(comboId: string) {
    setPreviewError((current) => {
      const next = { ...current };
      delete next[comboId];
      return next;
    });
    setPendingAction({ comboId, kind: "tryOn" });
    startTransition(async () => {
      try {
        const result = await generateLookPreviewAction(comboId);
        if (result.error) {
          setPreviewError((current) => ({
            ...current,
            [comboId]: result.error!,
          }));
          return;
        }
        if (result.previewUrl) {
          setPreviewOverride((current) => ({
            ...current,
            [comboId]: result.previewUrl!,
          }));
        }
        router.refresh();
      } finally {
        setPendingAction(null);
      }
    });
  }

  function toggleFavorite(combo: Combo) {
    const formData = new FormData();
    formData.set("combination_id", combo.id);
    formData.set("is_favorite", combo.is_favorite ? "false" : "true");
    setPendingAction({ comboId: combo.id, kind: "favorite" });
    startTransition(async () => {
      try {
        await toggleFavoriteCombinationAction(initial, formData);
        router.refresh();
      } finally {
        setPendingAction(null);
      }
    });
  }

  function discard(combo: Combo) {
    const formData = new FormData();
    formData.set("combination_id", combo.id);
    setPendingAction({ comboId: combo.id, kind: "discard" });
    startTransition(async () => {
      try {
        await deleteCombinationAction(initial, formData);
        setSelectedId(null);
        router.refresh();
      } finally {
        setPendingAction(null);
      }
    });
  }

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {combinations.map((combo) => {
          const thumbs = combo.items.filter(Boolean).slice(0, 3) as ComboItem[];
          const tryOnUrl = previewFor(combo);
          const cardBusy = isBusy(combo.id, "tryOn");
          return (
            <li key={combo.id}>
              <div className="overflow-hidden rounded-[1.1rem] border border-border bg-card transition-colors hover:border-accent/40">
                <button
                  type="button"
                  onClick={() => setSelectedId(combo.id)}
                  className="group w-full text-left"
                >
                  <div className="relative aspect-[4/3] bg-mist">
                    {tryOnUrl ? (
                      <Image
                        src={tryOnUrl}
                        alt={`${combo.title} try-on`}
                        fill
                        unoptimized
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                      />
                    ) : thumbs.length === 0 ? null : thumbs.length === 1 ? (
                      thumbs[0].signedUrl ? (
                        <Image
                          src={thumbs[0].signedUrl}
                          alt={combo.title}
                          fill
                          unoptimized
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                        />
                      ) : null
                    ) : (
                      <div className="absolute inset-0 grid grid-cols-2 gap-0.5 p-0.5">
                        {thumbs.slice(0, 2).map((item, index) => (
                          <div
                            key={item.id}
                            className={cn(
                              "relative overflow-hidden bg-mist",
                              thumbs.length > 2 && index === 1 && "row-span-1",
                            )}
                          >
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
                        ))}
                        {thumbs[2] ? (
                          <div className="relative col-span-2 overflow-hidden bg-mist">
                            {thumbs[2].signedUrl ? (
                              <Image
                                src={thumbs[2].signedUrl}
                                alt={thumbs[2].name || "Item"}
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                    )}
                    {combo.is_favorite ? (
                      <span className="absolute top-2 right-2 rounded-full bg-ink/70 p-1.5 text-white">
                        <Heart className="size-3 fill-current" aria-hidden />
                      </span>
                    ) : null}
                    {tryOnUrl ? (
                      <span className="absolute bottom-2 left-2 rounded-full bg-ink/70 px-2 py-1 text-[10px] text-white">
                        Try-on
                      </span>
                    ) : null}
                  </div>
                  <div className="space-y-0.5 px-3 pt-2.5 pb-2">
                    <p className="truncate text-sm font-medium">{combo.title}</p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {[
                        labelFor(WARDROBE_OCCASIONS, combo.occasion),
                        combo.source === "ai" ? "AI" : "Manual",
                        `${combo.items.filter(Boolean).length} pieces`,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                </button>

                {!tryOnUrl && visionReady ? (
                  <div className="border-t border-border px-3 py-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 w-full gap-1.5 text-xs"
                      disabled={cardBusy}
                      onClick={() => createTryOn(combo.id)}
                    >
                      <Sparkles className="size-3.5" />
                      {cardBusy ? "Dressing…" : "Create try-on"}
                    </Button>
                  </div>
                ) : null}
                {previewError[combo.id] ? (
                  <p className="px-3 pb-2 text-[11px] text-destructive" role="alert">
                    {previewError[combo.id]}
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>

      <AppModalShell
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        labelledBy={titleId}
        size="md"
        closeLabel="Close look details"
      >
        {selected ? (
          <>
            <AppModalHeader>
              <div className="min-w-0">
                <p className="text-xs tracking-[0.18em] text-accent uppercase">
                  Saved look
                </p>
                <h3
                  id={titleId}
                  className="mt-1 truncate font-display text-2xl tracking-tight"
                >
                  {selected.title}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {[
                    labelFor(WARDROBE_OCCASIONS, selected.occasion),
                    selected.source === "ai" ? "AI suggested" : "Manual",
                    selected.is_favorite ? "Favorite" : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-10 w-10 shrink-0 px-0"
                aria-label="Close"
                onClick={() => setSelectedId(null)}
              >
                <X className="size-4" />
              </Button>
            </AppModalHeader>

            <AppModalBody className="space-y-5">
              {previewFor(selected) ? (
                <div className="relative mx-auto aspect-[3/4] max-w-xs overflow-hidden rounded-2xl border border-border bg-mist">
                  <Image
                    src={previewFor(selected) as string}
                    alt={`${selected.title} on a mannequin`}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No try-on yet. Generate one to see these pieces on a mannequin
                  matched to your tone and proportions.
                </p>
              )}
              {selected.notes ? (
                <p className="text-sm text-muted-foreground">{selected.notes}</p>
              ) : null}

              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {selected.items.filter(Boolean).map((item) =>
                  item ? (
                    <div
                      key={item.id}
                      className="overflow-hidden rounded-xl border border-border"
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
                      <p className="truncate px-2 py-1.5 text-[11px] text-muted-foreground">
                        {item.name || "Untitled"}
                      </p>
                    </div>
                  ) : null,
                )}
              </div>

              {previewError[selected.id] ? (
                <p className="text-sm text-destructive" role="alert">
                  {previewError[selected.id]}
                </p>
              ) : null}

              <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                {visionReady ? (
                  <Button
                    type="button"
                    disabled={isBusy(selected.id, "tryOn")}
                    onClick={() => createTryOn(selected.id)}
                  >
                    {isBusy(selected.id, "tryOn")
                      ? "Dressing mannequin…"
                      : previewFor(selected)
                        ? "Refresh try-on"
                        : "Create try-on"}
                  </Button>
                ) : null}
                <Button
                  type="button"
                  variant="outline"
                  disabled={isBusy(selected.id, "favorite")}
                  onClick={() => toggleFavorite(selected)}
                >
                  {isBusy(selected.id, "favorite")
                    ? "Saving…"
                    : selected.is_favorite
                      ? "Unfavorite"
                      : "Favorite"}
                </Button>
                <DeleteIconButton
                  label="Discard look"
                  pending={isBusy(selected.id, "discard")}
                  onClick={() => discard(selected)}
                />
              </div>
            </AppModalBody>
          </>
        ) : null}
      </AppModalShell>
    </>
  );
}
