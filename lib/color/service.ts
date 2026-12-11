import { getVisionAnalyzer } from "@/lib/ai/vision/factory";
import type { StyleContextSummary } from "@/lib/ai/vision/provider";
import type { Json } from "@/lib/database.types";
import { USER_PHOTOS_BUCKET } from "@/lib/photos/service";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  canAccessColorJob,
  canAccessColorProfile,
  isOwnedColorPhotoPath,
} from "@/lib/color/access";
import { getEffectiveColorProfile } from "@/lib/color/effective";
import { toUserFacingColorErrorDetails } from "@/lib/color/errors";
import {
  colorAnalysisReportSchema,
  colorCorrectionSchema,
  garmentSuggestSchema,
  startColorAnalysisSchema,
  type ColorCorrection,
  type GarmentSuggestInput,
  type StartColorAnalysis,
} from "@/lib/color/schemas";
import {
  getOccasionPalettes,
  suggestFromGarmentColor,
} from "@/lib/color/suggestions";

type JsonObject = Exclude<Json, string | number | boolean | null | Json[]>;

function asJsonObject(value: Record<string, unknown>): JsonObject {
  return value as JsonObject;
}

const PROFILE_COLUMNS =
  "id, user_id, undertone_estimate, undertone_override, palette, palette_override, confidence, summary, user_corrections, source_photo_id, source_photo_path, job_id, created_at, updated_at";

const JOB_COLUMNS =
  "id, user_id, job_type, status, input_reference, result_reference, error, started_at, completed_at, created_at, updated_at";

const PHOTO_COLUMNS =
  "id, user_id, storage_path, photo_type, consent_storage, consent_ai_processing, consent_recorded_at, bytes, mime_type, width, height, created_at, updated_at";

const ANALYSIS_SIGNED_URL_SECONDS = 5 * 60;

async function loadStyleContext(
  userId: string,
): Promise<StyleContextSummary | undefined> {
  const supabase = createServiceSupabaseClient();
  const { data } = await supabase
    .from("style_profiles")
    .select(
      "preferred_styles, fashion_categories, budget_band, climate, lifestyle, favorite_colors, disliked_colors, fit_preferences, summary",
    )
    .eq("user_id", userId)
    .maybeSingle();
  if (!data) return undefined;
  return data;
}

async function signPhoto(path: string) {
  const supabase = createServiceSupabaseClient();
  const { data, error } = await supabase.storage
    .from(USER_PHOTOS_BUCKET)
    .createSignedUrl(path, ANALYSIS_SIGNED_URL_SECONDS);
  if (error || !data?.signedUrl) {
    throw new Error(error?.message || "Could not sign photo.");
  }
  return data.signedUrl;
}

async function markJobFailed(jobId: string, message: string) {
  const supabase = createServiceSupabaseClient();
  await supabase
    .from("ai_jobs")
    .update({
      status: "failed",
      error: message,
      completed_at: new Date().toISOString(),
    })
    .eq("id", jobId);
}

export async function getColorProfileForUser(viewerId: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("color_profiles")
    .select(PROFILE_COLUMNS)
    .eq("user_id", viewerId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  if (!canAccessColorProfile(viewerId, data.user_id)) {
    throw new Error("You can only view your own color profile.");
  }

  let sourcePhotoUrl: string | null = null;
  if (data.source_photo_path) {
    try {
      sourcePhotoUrl = await signPhoto(data.source_photo_path);
    } catch {
      sourcePhotoUrl = null;
    }
  }

  return {
    ...data,
    sourcePhotoUrl,
    effective: getEffectiveColorProfile(data),
  };
}

export async function enqueueColorAnalysis(
  viewerId: string,
  input: StartColorAnalysis,
) {
  const values = startColorAnalysisSchema.parse(input);
  const supabase = await createServerSupabaseClient();

  let photoId: string | null = values.photo_id ?? null;
  let storagePath: string | null = values.storage_path ?? null;

  if (photoId) {
    const { data: photo, error } = await supabase
      .from("user_photos")
      .select(PHOTO_COLUMNS)
      .eq("id", photoId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!photo) throw new Error("Photo not found.");
    if (photo.user_id !== viewerId) {
      throw new Error("You can only analyze your own photos.");
    }
    if (photo.consent_ai_processing !== "granted") {
      const { error: consentError } = await supabase
        .from("user_photos")
        .update({
          consent_ai_processing: "granted",
          consent_recorded_at: new Date().toISOString(),
        })
        .eq("id", photo.id)
        .eq("user_id", viewerId);
      if (consentError) throw new Error(consentError.message);
    }
    storagePath = photo.storage_path;
  } else if (storagePath) {
    if (!isOwnedColorPhotoPath(viewerId, storagePath)) {
      throw new Error("Photos must be stored under your account folder.");
    }
    const { data: photo, error } = await supabase
      .from("user_photos")
      .insert({
        user_id: viewerId,
        storage_path: storagePath,
        photo_type: "color",
        consent_storage: true,
        consent_ai_processing: "granted",
        consent_recorded_at: new Date().toISOString(),
      })
      .select(PHOTO_COLUMNS)
      .single();
    if (error) throw new Error(error.message);
    photoId = photo.id;
    storagePath = photo.storage_path;
  }

  if (!photoId || !storagePath) {
    throw new Error("Choose a vault photo or upload a new one.");
  }

  const { data: job, error: jobError } = await supabase
    .from("ai_jobs")
    .insert({
      user_id: viewerId,
      job_type: "color_analysis",
      status: "queued",
      input_reference: asJsonObject({
        photo_id: photoId,
        storage_path: storagePath,
      }),
    })
    .select(JOB_COLUMNS)
    .single();

  if (jobError) throw new Error(jobError.message);
  return { jobId: job.id, photoId };
}

export async function getColorJobStatus(viewerId: string, jobId: string) {
  const supabase = await createServerSupabaseClient();
  const { data: job, error } = await supabase
    .from("ai_jobs")
    .select(JOB_COLUMNS)
    .eq("id", jobId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!job) throw new Error("Job not found.");
  if (!canAccessColorJob(viewerId, job.user_id)) {
    throw new Error("You can only view your own jobs.");
  }

  const result = (job.result_reference ?? {}) as { color_profile_id?: string };
  const facing = job.error ? toUserFacingColorErrorDetails(job.error) : null;

  return {
    id: job.id,
    status: job.status,
    error: facing?.message ?? null,
    errorTitle: facing?.title ?? null,
    retryable: facing?.retryable ?? false,
    colorProfileId: result.color_profile_id ?? null,
    jobType: job.job_type,
  };
}

export async function processColorAnalysisJob(jobId: string) {
  const supabase = createServiceSupabaseClient();
  const { data: job, error: jobError } = await supabase
    .from("ai_jobs")
    .select(JOB_COLUMNS)
    .eq("id", jobId)
    .maybeSingle();

  if (jobError) throw new Error(jobError.message);
  if (!job) throw new Error("Job not found.");
  if (job.status === "succeeded") {
    return { ok: true as const, alreadyDone: true };
  }
  if (job.job_type !== "color_analysis") {
    await markJobFailed(jobId, "invalid_job_input");
    return { ok: false as const, error: "invalid_job_input" };
  }

  const input = job.input_reference as {
    photo_id?: string;
    storage_path?: string;
  };
  if (!input.storage_path) {
    await markJobFailed(jobId, "invalid_job_input");
    return { ok: false as const, error: "invalid_job_input" };
  }

  await supabase
    .from("ai_jobs")
    .update({
      status: "running",
      started_at: new Date().toISOString(),
      error: null,
    })
    .eq("id", jobId);

  if (input.photo_id) {
    const { data: photo } = await supabase
      .from("user_photos")
      .select(PHOTO_COLUMNS)
      .eq("id", input.photo_id)
      .maybeSingle();
    if (!photo) {
      await markJobFailed(jobId, "photo_not_found");
      return { ok: false as const, error: "photo_not_found" };
    }
    if (photo.consent_ai_processing !== "granted") {
      await supabase
        .from("user_photos")
        .update({
          consent_ai_processing: "granted",
          consent_recorded_at: new Date().toISOString(),
        })
        .eq("id", photo.id)
        .eq("user_id", photo.user_id);
    }
  }

  const vision = getVisionAnalyzer();
  if (!vision.ok) {
    await markJobFailed(jobId, "missing_key");
    return { ok: false as const, error: "missing_key" };
  }

  try {
    const imageUrl = await signPhoto(input.storage_path);
    const styleContext = await loadStyleContext(job.user_id);
    const raw = await vision.analyzer.analyzeColor({
      imageUrl,
      styleContext,
    });

    let report;
    try {
      report = colorAnalysisReportSchema.parse(raw);
    } catch {
      await markJobFailed(jobId, "invalid_model_response");
      return { ok: false as const, error: "invalid_model_response" };
    }

    const usage =
      "lastUsage" in vision.analyzer
        ? (
            vision.analyzer as {
              lastUsage?: {
                promptTokenCount?: number;
                candidatesTokenCount?: number;
              } | null;
            }
          ).lastUsage
        : null;

    const payload = {
      user_id: job.user_id,
      undertone_estimate: report.undertone,
      undertone_override: null as string | null,
      palette: report.palette as unknown as JsonObject,
      palette_override: null as Json | null,
      confidence: report.confidence,
      summary: report.summary,
      user_corrections: asJsonObject({ clothing_tips: report.clothing_tips }),
      source_photo_id: input.photo_id ?? null,
      source_photo_path: input.storage_path,
      job_id: jobId,
    };

    const { data: existing } = await supabase
      .from("color_profiles")
      .select("id")
      .eq("user_id", job.user_id)
      .maybeSingle();

    let profileId: string;
    if (existing) {
      const { data: updated, error: updateError } = await supabase
        .from("color_profiles")
        .update(payload)
        .eq("id", existing.id)
        .select(PROFILE_COLUMNS)
        .single();
      if (updateError) {
        await markJobFailed(jobId, updateError.message);
        return { ok: false as const, error: updateError.message };
      }
      profileId = updated.id;
    } else {
      const { data: created, error: createError } = await supabase
        .from("color_profiles")
        .insert(payload)
        .select(PROFILE_COLUMNS)
        .single();
      if (createError) {
        await markJobFailed(jobId, createError.message);
        return { ok: false as const, error: createError.message };
      }
      profileId = created.id;
    }

    await supabase.from("ai_usage").insert({
      user_id: job.user_id,
      job_id: jobId,
      provider: vision.analyzer.id,
      model: vision.analyzer.model,
      operation: "color_analysis",
      prompt_tokens: usage?.promptTokenCount ?? null,
      output_tokens: usage?.candidatesTokenCount ?? null,
      usage_metadata: asJsonObject((usage ?? {}) as Record<string, unknown>),
    });

    await supabase
      .from("ai_jobs")
      .update({
        status: "succeeded",
        completed_at: new Date().toISOString(),
        result_reference: asJsonObject({ color_profile_id: profileId }),
        error: null,
      })
      .eq("id", jobId);

    try {
      const { creditMatchingChallenges } = await import("@/lib/habits/service");
      await creditMatchingChallenges(job.user_id, "color_analysis");
    } catch (creditError) {
      console.warn(
        "[habits-credit] color_analysis",
        creditError instanceof Error ? creditError.message : creditError,
      );
    }

    try {
      const { awardColorLocked } = await import("@/lib/growth/award");
      await awardColorLocked(job.user_id);
    } catch (milestoneError) {
      console.warn(
        "[growth-milestone] color_locked",
        milestoneError instanceof Error
          ? milestoneError.message
          : milestoneError,
      );
    }

    return { ok: true as const, colorProfileId: profileId };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "analysis_failed";
    await markJobFailed(jobId, message);
    return { ok: false as const, error: message };
  }
}

export async function retryFailedColorAnalysis(
  viewerId: string,
  failedJobId: string,
) {
  const supabase = await createServerSupabaseClient();
  const { data: job, error } = await supabase
    .from("ai_jobs")
    .select(JOB_COLUMNS)
    .eq("id", failedJobId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!job) throw new Error("Job not found.");
  if (!canAccessColorJob(viewerId, job.user_id)) {
    throw new Error("You can only retry your own jobs.");
  }
  if (job.job_type !== "color_analysis" || job.status !== "failed") {
    throw new Error("Only failed color analyses can be retried.");
  }

  const input = job.input_reference as {
    photo_id?: string;
    storage_path?: string;
  };

  return enqueueColorAnalysis(viewerId, {
    photo_id: input.photo_id,
    storage_path: input.photo_id ? undefined : input.storage_path,
    consent_ai_processing: true,
  });
}

export async function applyColorCorrections(
  viewerId: string,
  input: ColorCorrection,
) {
  const values = colorCorrectionSchema.parse(input);
  const supabase = await createServerSupabaseClient();
  const { data: existing, error } = await supabase
    .from("color_profiles")
    .select(PROFILE_COLUMNS)
    .eq("user_id", viewerId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!existing) throw new Error("Run a color analysis before correcting it.");

  const prior =
    existing.user_corrections && typeof existing.user_corrections === "object"
      ? (existing.user_corrections as Record<string, unknown>)
      : {};

  const { data, error: updateError } = await supabase
    .from("color_profiles")
    .update({
      undertone_override:
        values.undertone_override === undefined
          ? existing.undertone_override
          : values.undertone_override,
      palette_override:
        values.palette_override === undefined
          ? existing.palette_override
          : values.palette_override === null
            ? null
            : (values.palette_override as unknown as JsonObject),
      user_corrections: asJsonObject({
        ...prior,
        notes: values.notes ?? prior.notes ?? null,
        updated_at: new Date().toISOString(),
      }),
    })
    .eq("id", existing.id)
    .eq("user_id", viewerId)
    .select(PROFILE_COLUMNS)
    .single();

  if (updateError) throw new Error(updateError.message);
  return {
    ...data,
    effective: getEffectiveColorProfile(data),
  };
}

export async function applyUndertoneToAppearance(viewerId: string) {
  const profile = await getColorProfileForUser(viewerId);
  if (!profile) throw new Error("No color profile to apply.");
  const undertone = profile.effective.undertone;
  if (!["warm", "cool", "neutral"].includes(undertone)) {
    throw new Error("Invalid undertone.");
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("appearance_profiles")
    .update({ skin_undertone_preference: undertone })
    .eq("user_id", viewerId);
  if (error) throw new Error(error.message);
  return { undertone };
}

export function listOccasionSuggestions(undertone: "warm" | "cool" | "neutral") {
  return getOccasionPalettes(undertone);
}

export function listGarmentSuggestions(
  undertone: "warm" | "cool" | "neutral",
  input: GarmentSuggestInput,
) {
  const values = garmentSuggestSchema.parse(input);
  return suggestFromGarmentColor(
    values.seed_color,
    undertone,
    values.occasion,
  );
}

export async function listFacePhotosForColor(viewerId: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("user_photos")
    .select(PHOTO_COLUMNS)
    .eq("user_id", viewerId)
    .in("photo_type", ["face", "color"])
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return Promise.all(
    (data ?? []).map(async (photo) => {
      const { data: signed } = await supabase.storage
        .from(USER_PHOTOS_BUCKET)
        .createSignedUrl(photo.storage_path, 60 * 60);
      return { ...photo, signedUrl: signed?.signedUrl ?? null };
    }),
  );
}
