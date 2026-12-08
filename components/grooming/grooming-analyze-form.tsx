"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState, useTransition } from "react";

import {
  prepareGroomingPhotoUpload,
  startGroomingSuggestAction,
  type GroomingActionState,
} from "@/app/grooming/actions";
import { ImageDropzone } from "@/components/photos/image-dropzone";
import { PhotoViewer } from "@/components/photos/photo-viewer";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { MAX_PHOTO_BYTES } from "@/lib/photos/schemas";

const initialState: GroomingActionState = { error: null, message: null };

export type GroomingFacePhoto = {
  id: string;
  photo_type: string;
  signedUrl: string | null;
};

export function GroomingAnalyzeForm({
  photos,
  visionReady,
}: {
  photos: GroomingFacePhoto[];
  visionReady: boolean;
}) {
  const router = useRouter();
  const [viewer, setViewer] = useState<{ src: string; alt: string } | null>(
    null,
  );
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
    startGroomingSuggestAction,
    initialState,
  );

  useEffect(() => {
    if (state.jobId) {
      router.push(`/grooming/pending/${state.jobId}`);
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
        const target = await prepareGroomingPhotoUpload({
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
            Grooming suggestions need a Gemini API key on the server. Previews
            also need an image-capable model (`GEMINI_IMAGE_MODEL`).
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
            Upload new
          </Button>
        </div>
      </div>

      {mode === "vault" ? (
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {photos.map((photo) => {
            const active = selectedPhotoId === photo.id;
            return (
              <button
                key={photo.id}
                type="button"
                className={`relative aspect-[3/4] overflow-hidden rounded-xl border ${
                  active ? "border-primary ring-2 ring-primary/30" : "border-border"
                }`}
                onClick={() => setSelectedPhotoId(photo.id)}
              >
                {photo.signedUrl ? (
                  <Image
                    src={photo.signedUrl}
                    alt="Vault face photo"
                    fill
                    unoptimized
                    className="object-cover"
                    onClick={(event) => {
                      event.stopPropagation();
                      setViewer({
                        src: photo.signedUrl!,
                        alt: "Vault face photo",
                      });
                    }}
                  />
                ) : null}
              </button>
            );
          })}
          {!photos.length ? (
            <p className="text-sm text-muted-foreground sm:col-span-3">
              No vault face photos yet. Upload a new clear face photo instead.
            </p>
          ) : null}
        </div>
      ) : (
        <ImageDropzone
          previewAlt="Grooming upload preview"
          previewUrl={pendingUpload?.previewUrl ?? null}
          busy={isPreparing}
          disabled={pending || !visionReady}
          onFile={(file) => onFileChange(file)}
        />
      )}

      {mode === "vault" && selectedPhotoId ? (
        <input type="hidden" name="photo_id" value={selectedPhotoId} />
      ) : null}
      {mode === "upload" && pendingUpload ? (
        <input
          type="hidden"
          name="storage_path"
          value={pendingUpload.storage_path}
        />
      ) : null}

      <div className="space-y-2">
        <Label className="flex items-start gap-2 text-sm font-normal">
          <input
            type="checkbox"
            name="consent_ai_processing"
            checked={consentAi}
            onChange={(event) => setConsentAi(event.target.checked)}
            className="mt-1"
          />
          <span>
            I consent to AI processing of this photo for grooming suggestions
            and optional simulation previews. Photos stay private. Previews are
            labeled simulations.
          </span>
        </Label>
      </div>

      {(localError || state.error) && (
        <p className="text-sm text-destructive">{localError || state.error}</p>
      )}

      <Button
        type="submit"
        disabled={
          !visionReady ||
          pending ||
          isPreparing ||
          !consentAi ||
          (mode === "vault" ? !selectedPhotoId : !pendingUpload)
        }
      >
        {pending ? "Starting…" : "Get grooming guidance"}
      </Button>

      <PhotoViewer
        open={Boolean(viewer)}
        src={viewer?.src ?? ""}
        alt={viewer?.alt ?? ""}
        onClose={() => setViewer(null)}
      />
    </form>
  );
}
