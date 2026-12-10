"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import {
  addLookToWardrobeAction,
  deleteOutfitAction,
  saveLookAction,
  unsaveLookAction,
} from "@/app/outfits/actions";
import { CategoryScoreBar } from "@/components/outfits/category-score-bar";
import { FollowUpThread, type FollowUpItem } from "@/components/outfits/follow-up-thread";
import { ScoreRing } from "@/components/outfits/score-ring";
import { Button } from "@/components/ui/button";
import { DeleteIconButton } from "@/components/ui/delete-icon-button";
import { labelFor, OUTFIT_OCCASIONS } from "@/lib/outfits/options";

type CategoryScore = {
  name: string;
  score: number;
  reason: string;
};

export function AnalysisReport({
  analysis,
  outfit,
  recommendations,
  followUps,
  signedUrl,
  saved,
  visionReady,
  wardrobeItemId = null,
}: {
  analysis: {
    id: string;
    overall_score: number;
    summary: string;
    strengths: string[];
    improvements: string[];
    confidence: string;
    category_scores: unknown;
    feedback_depth: string;
  };
  outfit: {
    id: string;
    title: string | null;
    occasion: string | null;
  } | null;
  recommendations: Array<{ id: string; content: string; recommendation_type: string }>;
  followUps: FollowUpItem[];
  signedUrl: string | null;
  saved: boolean;
  visionReady: boolean;
  wardrobeItemId?: string | null;
}) {
  const router = useRouter();
  const [isSaved, setIsSaved] = useState(saved);
  const [filedItemId, setFiledItemId] = useState<string | null>(wardrobeItemId);
  const [wardrobeMessage, setWardrobeMessage] = useState<string | null>(null);
  const [wardrobeError, setWardrobeError] = useState<string | null>(null);
  const [copyMessage, setCopyMessage] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const categories = Array.isArray(analysis.category_scores)
    ? (analysis.category_scores as CategoryScore[])
    : [];

  function toggleSave() {
    startTransition(async () => {
      if (isSaved) {
        await unsaveLookAction(outfit!.id);
        setIsSaved(false);
      } else {
        await saveLookAction(outfit!.id);
        setIsSaved(true);
      }
      router.refresh();
    });
  }

  async function copySummary() {
    const text = [
      `Overall ${Number(analysis.overall_score).toFixed(1)}/10`,
      analysis.summary,
      "",
      "What works:",
      ...analysis.strengths.map((item) => `• ${item}`),
      "",
      "What could improve:",
      ...analysis.improvements.map((item) => `• ${item}`),
    ].join("\n");
    await navigator.clipboard.writeText(text);
    setCopyMessage("Summary copied.");
  }

  return (
    <div className="space-y-10">
      <section className="grid gap-8 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)]">
        <div className="relative mx-auto aspect-[3/4] w-full max-w-sm overflow-hidden rounded-[1.6rem] border border-border bg-mist lg:mx-0">
          {signedUrl ? (
            <Image
              src={signedUrl}
              alt={outfit?.title || "Analyzed outfit"}
              fill
              unoptimized
              className="object-contain"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              Preview unavailable
            </div>
          )}
        </div>

        <div className="space-y-5">
          <div>
            <p className="text-xs tracking-[0.18em] text-accent uppercase">
              Outfit report
            </p>
            <h1 className="mt-2 font-display text-4xl tracking-tight">
              {outfit?.title?.trim() || "Your styling assessment"}
            </h1>
            <p className="mt-2 text-muted-foreground">
              {outfit?.occasion
                ? `Occasion · ${labelFor(OUTFIT_OCCASIONS, outfit.occasion)}`
                : "Occasion unspecified"}
              {" · "}
              Confidence {analysis.confidence}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <ScoreRing score={Number(analysis.overall_score)} />
            <p className="max-w-md text-lg text-muted-foreground">{analysis.summary}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {filedItemId ? (
              <Button
                type="button"
                disabled={pending}
                onClick={() => router.push(`/wardrobe/${filedItemId}`)}
              >
                Already in wardrobe
              </Button>
            ) : (
              <Button
                type="button"
                disabled={!outfit || pending}
                onClick={() => {
                  if (!outfit) return;
                  setWardrobeError(null);
                  setWardrobeMessage(null);
                  startTransition(async () => {
                    const result = await addLookToWardrobeAction(outfit.id);
                    if (result.error) {
                      setWardrobeError(result.error);
                      return;
                    }
                    if (result.itemId) setFiledItemId(result.itemId);
                    setWardrobeMessage(result.message);
                    router.refresh();
                  });
                }}
              >
                Add this look to my wardrobe
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              disabled={!outfit || pending}
              onClick={toggleSave}
            >
              {isSaved ? "Unsave look" : "Save look"}
            </Button>
            <Button type="button" variant="outline" onClick={copySummary}>
              Copy summary
            </Button>
            <DeleteIconButton
              label="Delete report"
              pending={pending}
              onClick={() => {
                if (!outfit) return;
                const title = outfit.title?.trim() || "this report";
                if (!window.confirm(`Delete “${title}” and its analysis?`)) return;
                setDeleteError(null);
                startTransition(async () => {
                  const result = await deleteOutfitAction(outfit.id);
                  if (result.error) {
                    setDeleteError(result.error);
                    return;
                  }
                  router.push("/analyze/history");
                });
              }}
            />
          </div>
          {wardrobeError ? (
            <p className="text-sm text-destructive" role="alert">
              {wardrobeError}
            </p>
          ) : null}
          {wardrobeMessage ? (
            <p className="text-sm text-muted-foreground" role="status">
              {wardrobeMessage}{" "}
              {filedItemId ? (
                <button
                  type="button"
                  className="underline underline-offset-4"
                  onClick={() => router.push(`/wardrobe/${filedItemId}`)}
                >
                  Open piece
                </button>
              ) : null}
            </p>
          ) : null}
          {deleteError ? (
            <p className="text-sm text-destructive" role="alert">
              {deleteError}
            </p>
          ) : null}
          {copyMessage ? (
            <p className="text-sm text-muted-foreground" role="status">
              {copyMessage}
            </p>
          ) : null}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-[1.4rem] border border-border bg-card px-5 py-5">
          <h2 className="font-display text-2xl tracking-tight">What works</h2>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            {analysis.strengths.map((item) => (
              <li key={item}>• {item}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-[1.4rem] border border-border bg-card px-5 py-5">
          <h2 className="font-display text-2xl tracking-tight">What could improve</h2>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            {analysis.improvements.length === 0 ? (
              <li>No major changes suggested.</li>
            ) : (
              analysis.improvements.map((item) => <li key={item}>• {item}</li>)
            )}
          </ul>
          {analysis.improvements[0] ? (
            <a
              href={`/shopping?q=${encodeURIComponent(analysis.improvements[0].slice(0, 80))}`}
              className="mt-4 inline-block text-sm underline"
            >
              Shop for this improvement
            </a>
          ) : null}
        </div>
      </section>

      <FollowUpThread
        analysisId={analysis.id}
        items={followUps}
        visionReady={visionReady}
      />

      <section className="rounded-[1.5rem] border border-border bg-card px-5 py-2 sm:px-6">
        <div className="border-b border-border py-5">
          <h2 className="font-display text-2xl tracking-tight">Category scores</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Transparent styling assessment — not attractiveness or personal worth.
          </p>
        </div>
        {categories.map((category) => (
          <CategoryScoreBar
            key={category.name}
            name={category.name}
            score={category.score}
            reason={category.reason}
          />
        ))}
      </section>

      {recommendations.length > 0 ? (
        <section className="rounded-[1.4rem] border border-border bg-mist/50 px-5 py-6">
          <h2 className="font-display text-2xl tracking-tight">Try instead</h2>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            {recommendations.map((item) => (
              <li key={item.id}>• {item.content}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <p className="text-xs text-muted-foreground">
        This is a styling assessment, not a measure of attractiveness or personal worth.
      </p>
    </div>
  );
}
