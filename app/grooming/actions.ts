"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";

import { isVisionConfigured } from "@/lib/ai/vision/factory";
import { requireUser } from "@/lib/auth/session";
import {
  toUserFacingGroomingError,
  toUserFacingGroomingUnavailableMessage,
} from "@/lib/grooming/errors";
import { triggerGroomingJob } from "@/lib/grooming/runner";
import {
  startGroomingPreviewSchema,
  startGroomingSuggestSchema,
} from "@/lib/grooming/schemas";
import {
  enqueueGroomingPreview,
  enqueueGroomingSuggest,
  getGroomingJobStatus,
  retryFailedGroomingJob,
} from "@/lib/grooming/service";
import {
  ALLOWED_PHOTO_MIME_TYPES,
  MAX_PHOTO_BYTES,
} from "@/lib/photos/schemas";
import { createPhotoUploadTarget } from "@/lib/photos/service";

export type GroomingActionState = {
  error: string | null;
  message: string | null;
  jobId?: string | null;
};

function revalidateGrooming() {
  revalidatePath("/grooming");
  revalidatePath("/grooming/results");
  revalidatePath("/grooming/routines");
  revalidatePath("/home");
}

export async function prepareGroomingPhotoUpload(input: {
  filename: string;
  mimeType: string;
  byteSize: number;
}) {
  const user = await requireUser();

  if (
    !ALLOWED_PHOTO_MIME_TYPES.includes(
      input.mimeType as (typeof ALLOWED_PHOTO_MIME_TYPES)[number],
    )
  ) {
    throw new Error("Use a JPEG, PNG, or WebP image.");
  }
  if (input.byteSize <= 0 || input.byteSize > MAX_PHOTO_BYTES) {
    throw new Error("Images must be 8 MB or smaller.");
  }

  return createPhotoUploadTarget(user.id, input.filename, input.mimeType);
}

export async function startGroomingSuggestAction(
  _prev: GroomingActionState,
  formData: FormData,
): Promise<GroomingActionState> {
  const user = await requireUser();
  const consentAi =
    formData.get("consent_ai_processing") === "on" ||
    formData.get("consent_ai_processing") === "true";

  const photoId = String(formData.get("photo_id") ?? "").trim() || undefined;
  const storagePath =
    String(formData.get("storage_path") ?? "").trim() || undefined;

  const parsed = startGroomingSuggestSchema.safeParse({
    photo_id: photoId,
    storage_path: storagePath,
    consent_ai_processing: consentAi ? true : undefined,
  });

  if (!parsed.success) {
    return {
      error:
        "Choose a vault face photo or finish a new upload, and confirm AI processing consent.",
      message: null,
    };
  }

  if (!isVisionConfigured()) {
    return {
      error: toUserFacingGroomingUnavailableMessage(),
      message: null,
    };
  }

  try {
    const { jobId } = await enqueueGroomingSuggest(user.id, parsed.data);
    after(() => {
      void triggerGroomingJob(jobId);
    });
    revalidateGrooming();
    return { error: null, message: null, jobId };
  } catch (error) {
    return {
      error: toUserFacingGroomingError(
        error instanceof Error ? error.message : null,
      ).message,
      message: null,
    };
  }
}

export async function startGroomingPreviewAction(
  suggestionId: string,
): Promise<GroomingActionState> {
  const user = await requireUser();
  const parsed = startGroomingPreviewSchema.safeParse({
    suggestion_id: suggestionId,
  });
  if (!parsed.success) {
    return { error: "Invalid suggestion.", message: null };
  }

  try {
    const { jobId } = await enqueueGroomingPreview(user.id, parsed.data);
    after(() => {
      void triggerGroomingJob(jobId);
    });
    revalidateGrooming();
    return { error: null, message: null, jobId };
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "Could not start preview generation.",
      message: null,
    };
  }
}

export async function pollGroomingJob(jobId: string) {
  const user = await requireUser();
  const status = await getGroomingJobStatus(user.id, jobId);
  if (!status) {
    return {
      status: "failed" as const,
      error: "Job not found.",
      errorTitle: "Not found",
      retryable: false,
      sessionId: null as string | null,
    };
  }
  return status;
}

export async function retryGroomingJobAction(jobId: string) {
  const user = await requireUser();
  try {
    const result = await retryFailedGroomingJob(user.id, jobId);
    after(() => {
      void triggerGroomingJob(result.jobId);
    });
    return { error: null as string | null, jobId: result.jobId };
  } catch (error) {
    return {
      error:
        error instanceof Error ? error.message : "Could not retry this job.",
      jobId: null as string | null,
    };
  }
}
