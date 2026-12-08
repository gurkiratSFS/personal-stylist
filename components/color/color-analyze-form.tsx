"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState, useTransition } from "react";
import {
  prepareColorPhotoUpload,
  startColorAnalysisAction,
  type ColorActionState,
} from "@/app/color/actions";
import { ImageDropzone } from "@/components/photos/image-dropzone";
import { PhotoViewer } from "@/components/photos/photo-viewer";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { MAX_PHOTO_BYTES } from "@/lib/photos/schemas";

const initialState: ColorActionState = { error: null, message: null };

export type ColorFacePhoto = {
  id: string;
  photo_type: string;
  signedUrl: string | null;
};

export function ColorAnalyzeForm({
  photos,
  visionReady,
}: {
  photos: ColorFacePhoto[];
  visionReady: boolean;
}) {
  const router = useRouter();
  const [viewer, setViewer] = useState<{ src: string; alt: string } | null>(null);
  const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(
    photos[0]?.id ?? null,
  );
  const [mode, setMode] = useState<"vault" | "upload">(
    photos.length ? "vault" : "upload",
  );
  const [consentAi, setConsentAi] = useState(false);
  const [pendingUpload, setPendingUpload] = useState<{
    storage_path: string;
    previewUrl: string;
  } | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [isPreparing, startPrepare] = useTransition();
  const [state, formAction, pending] = useActionState(
    startColorAnalysisAction,
    initialState,
  );

  useEffect(() => {
    if (state.jobId) {
      router.push(`/color/pending/${state.jobId}`);
    }
  }, [state.jobId, router]);

  function onFileChange(file: File | null) {
    setLocalError(null);
    setPendingUpload(null);
    if (!file) return;
    if (file.size > MAX_PHOTO_BYTES) {
      setLocalError("Images must be 8 MB or smaller.");
      return;
    }

    startPrepare(async () => {
      try {
        const target = await prepareColorPhotoUpload({
          filename: file.name,
          mimeType: file.type,
          byteSize: file.size,
        });
        const upload = await fetch(target.signedUrl, {
          method: "PUT",
          headers: { "Content-Type": file.type },
          body: file,
        });
        if (!upload.ok) {
          throw new Error("Upload failed. Try another image.");
        }
        setPendingUpload({
          storage_path: target.storagePath,
          previewUrl: URL.createObjectURL(file),
        });
        setMode("upload");
        setSelectedPhotoId(null);
      } catch (error) {
        setLocalError(error instanceof Error ? error.message : "Upload failed.");
      }
    });
  }

  return (
    <form action={formAction} className="space-y-8">
      {!visionReady ? (
        <div className="rounded-[1.2rem] border border-border bg-mist/70 px-5 py-4">
          <p className="font-medium text-foreground">Setup required</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Color analysis needs a vision API key on the server. You can still
            explore palettes manually once you have a saved profile or from
            Explore with a chosen undertone.
          </p>
        </div>
      ) : null}

      <div className="space-y-3">
        <p className="text-sm font-medium text-foreground">Photo source</p>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant={mode === "vault" ? "default" : "outline"}
            disabled={!photos.length}
            onClick={() => {
              setMode("vault");
              setPendingUpload(null);
              setSelectedPhotoId(photos[0]?.id ?? null);
            }}
          >
            Vault face photo
          </Button>
          <Button
            type="button"
            variant={mode === "upload" ? "default" : "outline"}
            onClick={() => {
              setMode("upload");
              setSelectedPhotoId(null);
            }}
          >
            New upload
          </Button>
        </div>
      </div>

      {mode === "vault" ? (
        <div className="space-y-3">
          <Label>Choose a face photo from your vault</Label>
          {!photos.length ? (
            <p className="text-sm text-muted-foreground">
              No face photos yet. Upload one here or add a face photo under
              Profile.
            </p>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {photos.map((photo) => {
                const selected = selectedPhotoId === photo.id;
                return (
                  <li key={photo.id} className="relative">
                    <button
                      type="button"
                      onClick={() => setSelectedPhotoId(photo.id)}
                      className={`relative aspect-square w-full overflow-hidden rounded-xl border ${
                        selected
                          ? "border-accent ring-2 ring-accent/40"
                          : "border-border"
                      }`}
                    >
                      {photo.signedUrl ? (
                        <Image
                          src={photo.signedUrl}
                          alt="Vault face photo"
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      ) : (
                        <span className="flex h-full items-center justify-center text-xs text-muted-foreground">
                          Unavailable
                        </span>
                      )}
                    </button>
                    {photo.signedUrl ? (
                      <button
                        type="button"
                        className="absolute inset-x-0 bottom-0 bg-ink/55 px-2 py-1 text-left text-[10px] text-white"
                        onClick={() =>
                          setViewer({
                            src: photo.signedUrl as string,
                            alt: "Vault face photo",
                          })
                        }
                      >
                        Click to preview and zoom
                      </button>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
          {selectedPhotoId ? (
            <input type="hidden" name="photo_id" value={selectedPhotoId} />
          ) : null}
        </div>
      ) : (
        <div className="space-y-3">
          <Label>Upload a new face photo for color analysis</Label>
          <ImageDropzone
            busy={isPreparing}
            previewUrl={pendingUpload?.previewUrl}
            previewAlt="Color photo preview"
            emptyLabel="Drag a face photo here, or click to choose"
            onFile={(file) => onFileChange(file)}
            onPreview={() => {
              if (!pendingUpload) return;
              setViewer({
                src: pendingUpload.previewUrl,
                alt: "Color photo preview",
              });
            }}
          />
          {pendingUpload ? (
            <input
              type="hidden"
              name="storage_path"
              value={pendingUpload.storage_path}
            />
          ) : null}
        </div>
      )}

      <label className="flex items-start gap-3 text-sm text-muted-foreground">
        <input
          type="checkbox"
          name="consent_ai_processing"
          checked={consentAi}
          onChange={(event) => setConsentAi(event.target.checked)}
          className="mt-1"
        />
        <span>
          I consent to AI processing of this photo for a styling color estimate
          only. Photos stay private and are not used to train models. No medical
          or ethnicity claims are made.
        </span>
      </label>

      {(localError || state.error) && (
        <p className="text-sm text-destructive" role="alert">
          {localError || state.error}
        </p>
      )}

      {viewer ? (
        <PhotoViewer
          src={viewer.src}
          alt={viewer.alt}
          open
          onClose={() => setViewer(null)}
        />
      ) : null}

      <Button
        type="submit"
        disabled={
          pending ||
          !consentAi ||
          !visionReady ||
          (mode === "vault" ? !selectedPhotoId : !pendingUpload)
        }
      >
        {pending ? "Starting…" : "Analyze colors"}
      </Button>
    </form>
  );
}
