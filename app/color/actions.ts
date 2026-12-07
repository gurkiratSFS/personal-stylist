"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth/session";
import { isVisionConfigured } from "@/lib/ai/vision/factory";
import {
  toUserFacingColorError,
  toUserFacingColorUnavailableMessage,
} from "@/lib/color/errors";
import { triggerColorJob } from "@/lib/color/runner";
import {
  colorCorrectionSchema,
  garmentSuggestSchema,
  startColorAnalysisSchema,
} from "@/lib/color/schemas";
import {
  applyColorCorrections,
  applyUndertoneToAppearance,
  enqueueColorAnalysis,
  getColorJobStatus,
  listGarmentSuggestions,
  listOccasionSuggestions,
  retryFailedColorAnalysis,
} from "@/lib/color/service";
import {
  ALLOWED_PHOTO_MIME_TYPES,
  MAX_PHOTO_BYTES,
} from "@/lib/photos/schemas";
import { createPhotoUploadTarget } from "@/lib/photos/service";

export type ColorActionState = {
  error: string | null;
  message: string | null;
  jobId?: string | null;
};

function revalidateColor() {
  revalidatePath("/color");
  revalidatePath("/color/results");
  revalidatePath("/color/explore");
  revalidatePath("/profile");
}

export async function prepareColorPhotoUpload(input: {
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

export async function startColorAnalysisAction(
  _prev: ColorActionState,
  formData: FormData,
): Promise<ColorActionState> {
  const user = await requireUser();
  const consentAi =
    formData.get("consent_ai_processing") === "on" ||
    formData.get("consent_ai_processing") === "true";

  const photoId = String(formData.get("photo_id") ?? "").trim() || undefined;
  const storagePath =
    String(formData.get("storage_path") ?? "").trim() || undefined;

  const parsed = startColorAnalysisSchema.safeParse({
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
      error: toUserFacingColorUnavailableMessage(),
      message: null,
    };
  }

  try {
    const { jobId } = await enqueueColorAnalysis(user.id, parsed.data);
    after(() => {
      void triggerColorJob(jobId);
    });
    revalidateColor();
    return {
      error: null,
      message: "Color analysis started.",
      jobId,
    };
  } catch (error) {
    return {
      error: toUserFacingColorError(
        error instanceof Error ? error.message : "Could not start analysis.",
      ),
      message: null,
    };
  }
}

export async function pollColorJob(jobId: string) {
  const user = await requireUser();
  return getColorJobStatus(user.id, jobId);
}

export async function retryColorAnalysisAction(
  failedJobId: string,
): Promise<ColorActionState> {
  const user = await requireUser();
  if (!isVisionConfigured()) {
    return {
      error: toUserFacingColorUnavailableMessage(),
      message: null,
    };
  }

  try {
    const { jobId } = await retryFailedColorAnalysis(user.id, failedJobId);
    after(() => {
      void triggerColorJob(jobId);
    });
    revalidateColor();
    return {
      error: null,
      message: "Retry started.",
      jobId,
    };
  } catch (error) {
    return {
      error: toUserFacingColorError(
        error instanceof Error ? error.message : "Could not retry analysis.",
      ),
      message: null,
    };
  }
}

export async function applyColorCorrectionsAction(
  _prev: ColorActionState,
  formData: FormData,
): Promise<ColorActionState> {
  const user = await requireUser();
  const undertoneRaw = String(formData.get("undertone_override") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim() || undefined;
  const clearOverride = formData.get("clear_override") === "true";

  const parsed = colorCorrectionSchema.safeParse({
    undertone_override: clearOverride
      ? null
      : undertoneRaw
        ? undertoneRaw
        : undefined,
    notes,
  });

  if (!parsed.success) {
    return {
      error: "Choose a valid undertone override.",
      message: null,
    };
  }

  try {
    await applyColorCorrections(user.id, parsed.data);
    revalidateColor();
    return {
      error: null,
      message: clearOverride
        ? "Using the estimated undertone again."
        : "Corrections saved.",
    };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Could not save corrections.",
      message: null,
    };
  }
}

export async function applyUndertoneToAppearanceAction(): Promise<ColorActionState> {
  const user = await requireUser();
  try {
    const { undertone } = await applyUndertoneToAppearance(user.id);
    revalidateColor();
    revalidatePath("/profile");
    return {
      error: null,
      message: `Appearance preference updated to ${undertone}.`,
    };
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error.message
          : "Could not update appearance preference.",
      message: null,
    };
  }
}

export async function getOccasionSuggestionsAction(
  undertone: "warm" | "cool" | "neutral",
) {
  await requireUser();
  return listOccasionSuggestions(undertone);
}

export async function getGarmentSuggestionsAction(input: {
  seed_color: string;
  occasion?: string;
  undertone: "warm" | "cool" | "neutral";
}) {
  await requireUser();
  const parsed = garmentSuggestSchema.safeParse({
    seed_color: input.seed_color,
    occasion: input.occasion,
  });
  if (!parsed.success) {
    throw new Error("Choose a garment color.");
  }
  return listGarmentSuggestions(input.undertone, parsed.data);
}
