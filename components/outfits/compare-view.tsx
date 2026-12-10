"use client";

import Image from "next/image";
import { useActionState, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import {
  compareUploadedLooksAction,
  pollCompareJob,
  prepareOutfitUpload,
  startCompareAction,
  type OutfitActionState,
} from "@/app/outfits/actions";
import { ImageDropzone } from "@/components/photos/image-dropzone";
import { PhotoViewer } from "@/components/photos/photo-viewer";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { MAX_OUTFIT_BYTES } from "@/lib/outfits/schemas";

const initialState: OutfitActionState = { error: null, message: null };

type LookOption = {
  outfitId: string;
  title: string;
  signedUrl: string | null;
};

export function CompareView({
  options,
  visionReady,
}: {
  options: LookOption[];
  visionReady: boolean;
}) {
  const router = useRouter();
  const [source, setSource] = useState<"saved" | "upload">(
    options.length >= 2 ? "saved" : "upload",
  );
  const [outfitA, setOutfitA] = useState(options[0]?.outfitId ?? "");
  const [outfitB, setOutfitB] = useState(options[1]?.outfitId ?? "");
  const [consentAi, setConsentAi] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [viewer, setViewer] = useState<{ src: string; alt: string } | null>(null);
  const [uploads, setUploads] = useState<{
    a: { image_path: string; mime_type: string; bytes: number; previewUrl: string } | null;
    b: { image_path: string; mime_type: string; bytes: number; previewUrl: string } | null;
  }>({ a: null, b: null });
  const [preparingSide, setPreparingSide] = useState<"a" | "b" | null>(null);
  const [, startPrepare] = useTransition();
  const [compareResult, setCompareResult] = useState<{
    summary: string;
    prefer: "a" | "b" | "tie";
    reasons: string[];
  } | null>(null);
  const [pollError, setPollError] = useState<string | null>(null);
  const [state, formAction, pending] = useActionState(
    startCompareAction,
    initialState,
  );
  const [uploadState, uploadAction, uploadPending] = useActionState(
    compareUploadedLooksAction,
    initialState,
  );

  const activeJobId = state.jobId || uploadState.jobId;

  function stageUpload(side: "a" | "b", file: File) {
    setUploadError(null);
    if (file.size > MAX_OUTFIT_BYTES) {
      setUploadError("Images must be 8 MB or smaller.");
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setUploadError("Use a JPEG, PNG, or WebP image.");
      return;
    }
    setPreparingSide(side);
    startPrepare(async () => {
      try {
        const target = await prepareOutfitUpload({
          filename: file.name,
          mimeType: file.type,
          byteSize: file.size,
        });
        const upload = await fetch(target.signedUrl, {
          method: "PUT",
          headers: { "Content-Type": file.type },
          body: file,
        });
        if (!upload.ok) throw new Error("Upload failed. Try another image.");
        setUploads((current) => ({
          ...current,
          [side]: {
            image_path: target.storagePath,
            mime_type: file.type,
            bytes: file.size,
            previewUrl: URL.createObjectURL(file),
          },
        }));
      } catch (error) {
        setUploadError(error instanceof Error ? error.message : "Upload failed.");
      } finally {
        setPreparingSide(null);
      }
    });
  }

  useEffect(() => {
    if (!activeJobId) return;
    const jobId = activeJobId;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    async function tick() {
      try {
        const result = await pollCompareJob(jobId);
        if (cancelled) return;
        if (result.status === "succeeded" && result.result?.compare) {
          setCompareResult(result.result.compare);
          router.refresh();
          return;
        }
        if (result.status === "failed") {
          setPollError(
            result.error ||
              "We couldn’t finish this comparison right now. Please try again in a moment.",
          );
          return;
        }
        timer = setTimeout(tick, 1500);
      } catch {
        if (cancelled) return;
        setPollError(
          "We couldn’t check comparison status. Please try again in a moment.",
        );
      }
    }

    void tick();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [activeJobId, router]);

  const lookA = options.find((item) => item.outfitId === outfitA);
  const lookB = options.find((item) => item.outfitId === outfitB);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant={source === "saved" ? "default" : "outline"}
          disabled={options.length < 2}
          onClick={() => setSource("saved")}
        >
          Kept looks
        </Button>
        <Button
          type="button"
          variant={source === "upload" ? "default" : "outline"}
          onClick={() => setSource("upload")}
        >
          Upload two photos
        </Button>
      </div>

      {source === "saved" ? (
      <form action={formAction} className="space-y-5">
        <input type="hidden" name="outfit_a_id" value={outfitA} />
        <input type="hidden" name="outfit_b_id" value={outfitB} />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="outfit_a">Look A</Label>
            <select
              id="outfit_a"
              value={outfitA}
              onChange={(event) => setOutfitA(event.target.value)}
              className="h-11 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm"
            >
              {options.map((option) => (
                <option key={option.outfitId} value={option.outfitId}>
                  {option.title}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="outfit_b">Look B</Label>
            <select
              id="outfit_b"
              value={outfitB}
              onChange={(event) => setOutfitB(event.target.value)}
              className="h-11 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm"
            >
              {options.map((option) => (
                <option key={option.outfitId} value={option.outfitId}>
                  {option.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <button
            type="button"
            className="relative aspect-[3/4] overflow-hidden rounded-[1.3rem] border border-border bg-mist text-left"
            disabled={!lookA?.signedUrl}
            onClick={() => {
              if (!lookA?.signedUrl) return;
              setViewer({ src: lookA.signedUrl, alt: lookA.title });
            }}
          >
            {lookA?.signedUrl ? (
              <Image src={lookA.signedUrl} alt={lookA.title} fill unoptimized className="object-contain" />
            ) : null}
            {lookA?.signedUrl ? (
              <span className="absolute inset-x-0 bottom-0 bg-ink/55 px-3 py-2 text-xs text-white">
                Click to preview and zoom
              </span>
            ) : null}
          </button>
          <button
            type="button"
            className="relative aspect-[3/4] overflow-hidden rounded-[1.3rem] border border-border bg-mist text-left"
            disabled={!lookB?.signedUrl}
            onClick={() => {
              if (!lookB?.signedUrl) return;
              setViewer({ src: lookB.signedUrl, alt: lookB.title });
            }}
          >
            {lookB?.signedUrl ? (
              <Image src={lookB.signedUrl} alt={lookB.title} fill unoptimized className="object-contain" />
            ) : null}
            {lookB?.signedUrl ? (
              <span className="absolute inset-x-0 bottom-0 bg-ink/55 px-3 py-2 text-xs text-white">
                Click to preview and zoom
              </span>
            ) : null}
          </button>
        </div>

        <Button type="submit" disabled={!visionReady || pending || uploadPending || options.length < 2 || outfitA === outfitB}>
          {pending || activeJobId ? "Comparing…" : "Compare looks"}
        </Button>
        {state.error || pollError ? (
          <p className="text-sm text-destructive" role="alert">
            {state.error || pollError}
          </p>
        ) : null}
      </form>
      ) : (
        <form action={uploadAction} className="space-y-5">
          <input type="hidden" name="image_path_a" value={uploads.a?.image_path ?? ""} />
          <input type="hidden" name="mime_type_a" value={uploads.a?.mime_type ?? ""} />
          <input type="hidden" name="bytes_a" value={uploads.a ? String(uploads.a.bytes) : ""} />
          <input type="hidden" name="image_path_b" value={uploads.b?.image_path ?? ""} />
          <input type="hidden" name="mime_type_b" value={uploads.b?.mime_type ?? ""} />
          <input type="hidden" name="bytes_b" value={uploads.b ? String(uploads.b.bytes) : ""} />
          <input type="hidden" name="consent_ai_processing" value={consentAi ? "true" : "false"} />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Look A</Label>
              <ImageDropzone
                busy={preparingSide === "a"}
                previewUrl={uploads.a?.previewUrl}
                previewAlt="Look A upload"
                emptyLabel="Drag look A here, or click to choose"
                onFile={(file) => stageUpload("a", file)}
                onPreview={() => {
                  if (!uploads.a) return;
                  setViewer({ src: uploads.a.previewUrl, alt: "Look A upload" });
                }}
              />
            </div>
            <div className="space-y-2">
              <Label>Look B</Label>
              <ImageDropzone
                busy={preparingSide === "b"}
                previewUrl={uploads.b?.previewUrl}
                previewAlt="Look B upload"
                emptyLabel="Drag look B here, or click to choose"
                onFile={(file) => stageUpload("b", file)}
                onPreview={() => {
                  if (!uploads.b) return;
                  setViewer({ src: uploads.b.previewUrl, alt: "Look B upload" });
                }}
              />
            </div>
          </div>
          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              className="mt-1 size-4 rounded border-border"
              checked={consentAi}
              onChange={(event) => setConsentAi(event.target.checked)}
            />
            <span>
              I consent to a one-time styling comparison of these photos. Images are not used for model training.
            </span>
          </label>
          <Button
            type="submit"
            disabled={
              !visionReady ||
              uploadPending ||
              pending ||
              !consentAi ||
              !uploads.a ||
              !uploads.b
            }
          >
            {uploadPending || (source === "upload" && activeJobId) ? "Comparing…" : "Compare these photos"}
          </Button>
          {uploadError || uploadState.error || pollError ? (
            <p className="text-sm text-destructive" role="alert">
              {uploadError || uploadState.error || pollError}
            </p>
          ) : null}
        </form>
      )}

      {viewer ? (
        <PhotoViewer
          src={viewer.src}
          alt={viewer.alt}
          open
          onClose={() => setViewer(null)}
        />
      ) : null}

      {compareResult ? (
        <section className="rounded-[1.4rem] border border-border bg-card px-5 py-6">
          <p className="text-xs tracking-[0.18em] text-accent uppercase">Comparison</p>
          <h2 className="mt-2 font-display text-3xl tracking-tight">
            {compareResult.prefer === "tie"
              ? "These looks are evenly matched"
              : compareResult.prefer === "a"
                ? "Look A edges ahead"
                : "Look B edges ahead"}
          </h2>
          <p className="mt-3 text-muted-foreground">{compareResult.summary}</p>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            {compareResult.reasons.map((reason) => (
              <li key={reason}>• {reason}</li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
