import { randomUUID } from "crypto";

import { getVisionAnalyzer } from "@/lib/ai/vision/factory";
import { getGroomingImageGenerator } from "@/lib/ai/vision/image";
import type { StyleContextSummary } from "@/lib/ai/vision/provider";
import type { Json } from "@/lib/database.types";
import {
  canAccessGroomingJob,
  canAccessGroomingSession,
  isOwnedGroomingPhotoPath,
} from "@/lib/grooming/access";
import { toUserFacingGroomingErrorDetails } from "@/lib/grooming/errors";
import { PREVIEW_SIMULATION_LABEL } from "@/lib/grooming/options";
import {
  parseGroomingSuggestReport,
  startGroomingPreviewSchema,
  startGroomingSuggestSchema,
  type StartGroomingPreview,
  type StartGroomingSuggest,
} from "@/lib/grooming/schemas";
import { USER_PHOTOS_BUCKET } from "@/lib/photos/service";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type JsonObject = Exclude<Json, string | number | boolean | null | Json[]>;

function asJsonObject(value: Record<string, unknown>): JsonObject {
  return value as JsonObject;
}

const SESSION_COLUMNS =
  "id, user_id, source_photo_id, source_photo_path, consent_ai_processing, summary, confidence, barber_card, suggest_job_id, status, created_at, updated_at";

const SUGGESTION_COLUMNS =
  "id, session_id, user_id, rank, kind, title, rationale, hair, beard, is_hero_candidate, created_at, updated_at";

const PREVIEW_COLUMNS =
  "id, suggestion_id, user_id, storage_path, job_id, label, is_hero, created_at, updated_at";

const ROUTINE_COLUMNS =
  "id, session_id, user_id, title, category, disclaimer, created_at, updated_at";

const ROUTINE_ITEM_COLUMNS =
  "id, routine_id, user_id, step_order, instruction, frequency, created_at, updated_at";

const JOB_COLUMNS =
  "id, user_id, job_type, status, input_reference, result_reference, error, started_at, completed_at, created_at, updated_at";

const PHOTO_COLUMNS =
  "id, user_id, storage_path, photo_type, consent_storage, consent_ai_processing, consent_recorded_at, bytes, mime_type, width, height, created_at, updated_at";

const SIGNED_URL_SECONDS = 5 * 60;
const PREVIEW_BUCKET = USER_PHOTOS_BUCKET;
const MAX_ACTIVE_PREVIEW_JOBS = 3;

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

async function loadAppearanceContext(userId: string) {
  const supabase = createServiceSupabaseClient();
  const [{ data: appearance }, { data: color }, { data: style }] =
    await Promise.all([
      supabase
        .from("appearance_profiles")
        .select(
          "hair_type, preferred_hairstyles, grooming_preferences, gender_presentation",
        )
        .eq("user_id", userId)
        .maybeSingle(),
      supabase
        .from("color_profiles")
        .select("undertone_override, undertone_estimate")
        .eq("user_id", userId)
        .maybeSingle(),
      supabase
        .from("style_profiles")
        .select("grooming_notes")
        .eq("user_id", userId)
        .maybeSingle(),
    ]);
  return {
    hair_type: appearance?.hair_type ?? null,
    preferred_hairstyles: appearance?.preferred_hairstyles ?? [],
    grooming_preferences: appearance?.grooming_preferences ?? [],
    gender_presentation: appearance?.gender_presentation ?? null,
    grooming_notes: style?.grooming_notes ?? null,
    undertone: color?.undertone_override || color?.undertone_estimate || null,
  };
}

async function signPhoto(path: string) {
  const supabase = createServiceSupabaseClient();
  const { data, error } = await supabase.storage
    .from(USER_PHOTOS_BUCKET)
    .createSignedUrl(path, SIGNED_URL_SECONDS);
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

export async function listFacePhotosForGrooming(viewerId: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("user_photos")
    .select(PHOTO_COLUMNS)
    .eq("user_id", viewerId)
    .in("photo_type", ["face", "color", "grooming"])
    .order("created_at", { ascending: false })
    .limit(24);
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

export async function enqueueGroomingSuggest(
  viewerId: string,
  input: StartGroomingSuggest,
) {
  const values = startGroomingSuggestSchema.parse(input);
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
    if (!isOwnedGroomingPhotoPath(viewerId, storagePath)) {
      throw new Error("Photos must be stored under your account folder.");
    }
    const { data: photo, error } = await supabase
      .from("user_photos")
      .insert({
        user_id: viewerId,
        storage_path: storagePath,
        photo_type: "grooming",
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
      job_type: "grooming_suggest",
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

export async function enqueueGroomingPreview(
  viewerId: string,
  input: StartGroomingPreview,
) {
  const values = startGroomingPreviewSchema.parse(input);
  const supabase = await createServerSupabaseClient();

  const { data: suggestion, error } = await supabase
    .from("grooming_suggestions")
    .select(SUGGESTION_COLUMNS)
    .eq("id", values.suggestion_id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!suggestion) throw new Error("Suggestion not found.");
  if (suggestion.user_id !== viewerId) {
    throw new Error("You can only preview your own suggestions.");
  }

  const { count } = await supabase
    .from("ai_jobs")
    .select("id", { count: "exact", head: true })
    .eq("user_id", viewerId)
    .eq("job_type", "grooming_preview")
    .in("status", ["queued", "running"]);

  if ((count ?? 0) >= MAX_ACTIVE_PREVIEW_JOBS) {
    throw new Error(
      "Too many preview jobs in progress. Wait for one to finish.",
    );
  }

  const { data: existingPreview } = await supabase
    .from("grooming_previews")
    .select("id")
    .eq("suggestion_id", suggestion.id)
    .maybeSingle();
  if (existingPreview) {
    throw new Error("A preview already exists for this suggestion.");
  }

  const { data: session } = await supabase
    .from("grooming_sessions")
    .select("source_photo_path, source_photo_id")
    .eq("id", suggestion.session_id)
    .maybeSingle();
  if (!session?.source_photo_path) {
    throw new Error("Session photo is missing.");
  }

  const { data: job, error: jobError } = await supabase
    .from("ai_jobs")
    .insert({
      user_id: viewerId,
      job_type: "grooming_preview",
      status: "queued",
      input_reference: asJsonObject({
        suggestion_id: suggestion.id,
        session_id: suggestion.session_id,
        storage_path: session.source_photo_path,
        photo_id: session.source_photo_id,
      }),
    })
    .select(JOB_COLUMNS)
    .single();

  if (jobError) throw new Error(jobError.message);
  return { jobId: job.id, suggestionId: suggestion.id };
}

export async function getGroomingJobStatus(viewerId: string, jobId: string) {
  const supabase = await createServerSupabaseClient();
  const { data: job, error } = await supabase
    .from("ai_jobs")
    .select(JOB_COLUMNS)
    .eq("id", jobId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!job) return null;
  if (!canAccessGroomingJob(viewerId, job.user_id)) {
    throw new Error("You can only view your own jobs.");
  }

  const facing =
    job.status === "failed"
      ? toUserFacingGroomingErrorDetails(job.error)
      : null;

  const result = (job.result_reference ?? {}) as {
    session_id?: string;
    preview_id?: string;
    suggestion_id?: string;
  };

  return {
    id: job.id,
    status: job.status,
    jobType: job.job_type,
    error: facing?.message ?? job.error,
    errorTitle: facing?.title ?? null,
    retryable: facing?.retryable ?? job.status === "failed",
    sessionId: result.session_id ?? null,
    previewId: result.preview_id ?? null,
    suggestionId: result.suggestion_id ?? null,
  };
}

async function storePreviewImage(options: {
  userId: string;
  suggestionId: string;
  mimeType: string;
  bytes: Buffer;
  jobId: string;
  isHero: boolean;
}) {
  const supabase = createServiceSupabaseClient();
  const ext = options.mimeType.includes("jpeg")
    ? "jpg"
    : options.mimeType.includes("webp")
      ? "webp"
      : "png";
  const storagePath = `grooming-previews/${options.userId}/${options.suggestionId}/${randomUUID()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(PREVIEW_BUCKET)
    .upload(storagePath, options.bytes, {
      contentType: options.mimeType,
      upsert: false,
    });
  if (uploadError) throw new Error(uploadError.message);

  const { data: preview, error } = await supabase
    .from("grooming_previews")
    .insert({
      suggestion_id: options.suggestionId,
      user_id: options.userId,
      storage_path: storagePath,
      job_id: options.jobId,
      label: PREVIEW_SIMULATION_LABEL,
      is_hero: options.isHero,
    })
    .select(PREVIEW_COLUMNS)
    .single();
  if (error) throw new Error(error.message);
  return preview;
}

export async function processGroomingJob(jobId: string) {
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

  if (job.job_type === "grooming_suggest") {
    return processSuggestJob(job);
  }
  if (job.job_type === "grooming_preview") {
    return processPreviewJob(job);
  }

  await markJobFailed(jobId, "invalid_job_input");
  return { ok: false as const, error: "invalid_job_input" };
}

async function processSuggestJob(job: {
  id: string;
  user_id: string;
  input_reference: Json;
}) {
  const supabase = createServiceSupabaseClient();
  const input = job.input_reference as {
    photo_id?: string;
    storage_path?: string;
  };
  if (!input.storage_path) {
    await markJobFailed(job.id, "invalid_job_input");
    return { ok: false as const, error: "invalid_job_input" };
  }

  await supabase
    .from("ai_jobs")
    .update({
      status: "running",
      started_at: new Date().toISOString(),
      error: null,
    })
    .eq("id", job.id);

  if (input.photo_id) {
    const { data: photo } = await supabase
      .from("user_photos")
      .select(PHOTO_COLUMNS)
      .eq("id", input.photo_id)
      .maybeSingle();
    if (!photo) {
      await markJobFailed(job.id, "photo_not_found");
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
    await markJobFailed(job.id, "missing_key");
    return { ok: false as const, error: "missing_key" };
  }

  try {
    const imageUrl = await signPhoto(input.storage_path);
    const [styleContext, appearanceContext] = await Promise.all([
      loadStyleContext(job.user_id),
      loadAppearanceContext(job.user_id),
    ]);

    const raw = await vision.analyzer.suggestGrooming({
      imageUrl,
      styleContext,
      appearanceContext,
    });

    let report;
    try {
      report = parseGroomingSuggestReport(raw);
    } catch (error) {
      const details =
        error && typeof error === "object" && "issues" in error
          ? JSON.stringify(
              (error as { issues: unknown }).issues,
            ).slice(0, 800)
          : error instanceof Error
            ? error.message.slice(0, 800)
            : "unknown";
      console.error(
        `[grooming] invalid_model_response job=${job.id}: ${details}`,
      );
      await markJobFailed(job.id, "invalid_model_response");
      return { ok: false as const, error: "invalid_model_response" };
    }

    const { data: session, error: sessionError } = await supabase
      .from("grooming_sessions")
      .insert({
        user_id: job.user_id,
        source_photo_id: input.photo_id ?? null,
        source_photo_path: input.storage_path,
        consent_ai_processing: "granted",
        summary: report.summary,
        confidence: report.confidence,
        barber_card: report.barber_card as unknown as JsonObject,
        suggest_job_id: job.id,
        status: "ready",
      })
      .select(SESSION_COLUMNS)
      .single();
    if (sessionError) {
      await markJobFailed(job.id, sessionError.message);
      return { ok: false as const, error: sessionError.message };
    }

    const suggestionRows = [];
    for (const suggestion of report.suggestions) {
      const { data: row, error } = await supabase
        .from("grooming_suggestions")
        .insert({
          session_id: session.id,
          user_id: job.user_id,
          rank: suggestion.rank,
          kind: suggestion.kind,
          title: suggestion.title,
          rationale: suggestion.rationale,
          hair: (suggestion.hair ?? null) as unknown as Json,
          beard: (suggestion.beard ?? null) as unknown as Json,
          is_hero_candidate: suggestion.is_hero_candidate,
        })
        .select(SUGGESTION_COLUMNS)
        .single();
      if (error) {
        await markJobFailed(job.id, error.message);
        return { ok: false as const, error: error.message };
      }
      suggestionRows.push(row);
    }

    for (const routine of report.routines) {
      const { data: routineRow, error: routineError } = await supabase
        .from("grooming_routines")
        .insert({
          session_id: session.id,
          user_id: job.user_id,
          title: routine.title,
          category: routine.category,
          disclaimer: routine.disclaimer,
        })
        .select(ROUTINE_COLUMNS)
        .single();
      if (routineError) {
        await markJobFailed(job.id, routineError.message);
        return { ok: false as const, error: routineError.message };
      }
      for (const item of routine.items) {
        const { error: itemError } = await supabase
          .from("grooming_routine_items")
          .insert({
            routine_id: routineRow.id,
            user_id: job.user_id,
            step_order: item.step_order,
            instruction: item.instruction,
            frequency: item.frequency ?? null,
          });
        if (itemError) {
          await markJobFailed(job.id, itemError.message);
          return { ok: false as const, error: itemError.message };
        }
      }
    }

    const hero =
      suggestionRows.find((row) => row.is_hero_candidate) ?? suggestionRows[0];
    let previewWarning: string | null = null;
    let previewId: string | null = null;

    const imageGen = getGroomingImageGenerator();
    if (imageGen.ok && hero) {
      try {
        const generated = await imageGen.generator.generateGroomingPreview({
          imageUrl,
          title: hero.title,
          kind: hero.kind,
          hair: (hero.hair as Record<string, unknown> | null) ?? null,
          beard: (hero.beard as Record<string, unknown> | null) ?? null,
          rationale: hero.rationale,
        });
        const preview = await storePreviewImage({
          userId: job.user_id,
          suggestionId: hero.id,
          mimeType: generated.mimeType,
          bytes: generated.bytes,
          jobId: job.id,
          isHero: true,
        });
        previewId = preview.id;
      } catch (error) {
        previewWarning =
          error instanceof Error ? error.message : "preview_failed";
        await supabase
          .from("grooming_sessions")
          .update({ status: "partial" })
          .eq("id", session.id);
      }
    } else {
      previewWarning = "missing_key";
      await supabase
        .from("grooming_sessions")
        .update({ status: "partial" })
        .eq("id", session.id);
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

    await supabase.from("ai_usage").insert({
      user_id: job.user_id,
      job_id: job.id,
      provider: vision.analyzer.id,
      model: vision.analyzer.model,
      operation: "grooming_suggest",
      prompt_tokens: usage?.promptTokenCount ?? null,
      output_tokens: usage?.candidatesTokenCount ?? null,
      usage_metadata: asJsonObject({
        ...(usage ?? {}),
        preview_warning: previewWarning,
      } as Record<string, unknown>),
    });

    await supabase
      .from("ai_jobs")
      .update({
        status: "succeeded",
        completed_at: new Date().toISOString(),
        result_reference: asJsonObject({
          session_id: session.id,
          preview_id: previewId,
          preview_warning: previewWarning,
        }),
        error: null,
      })
      .eq("id", job.id);

    return { ok: true as const, sessionId: session.id, previewId };
  } catch (error) {
    const message = error instanceof Error ? error.message : "analysis_failed";
    await markJobFailed(job.id, message);
    return { ok: false as const, error: message };
  }
}

async function processPreviewJob(job: {
  id: string;
  user_id: string;
  input_reference: Json;
}) {
  const supabase = createServiceSupabaseClient();
  const input = job.input_reference as {
    suggestion_id?: string;
    storage_path?: string;
  };
  if (!input.suggestion_id || !input.storage_path) {
    await markJobFailed(job.id, "invalid_job_input");
    return { ok: false as const, error: "invalid_job_input" };
  }

  await supabase
    .from("ai_jobs")
    .update({
      status: "running",
      started_at: new Date().toISOString(),
      error: null,
    })
    .eq("id", job.id);

  const { data: suggestion } = await supabase
    .from("grooming_suggestions")
    .select(SUGGESTION_COLUMNS)
    .eq("id", input.suggestion_id)
    .maybeSingle();
  if (!suggestion || suggestion.user_id !== job.user_id) {
    await markJobFailed(job.id, "suggestion_not_found");
    return { ok: false as const, error: "suggestion_not_found" };
  }

  const imageGen = getGroomingImageGenerator();
  if (!imageGen.ok) {
    await markJobFailed(job.id, "missing_key");
    return { ok: false as const, error: "missing_key" };
  }

  try {
    const imageUrl = await signPhoto(input.storage_path);
    const generated = await imageGen.generator.generateGroomingPreview({
      imageUrl,
      title: suggestion.title,
      kind: suggestion.kind,
      hair: (suggestion.hair as Record<string, unknown> | null) ?? null,
      beard: (suggestion.beard as Record<string, unknown> | null) ?? null,
      rationale: suggestion.rationale,
    });
    const preview = await storePreviewImage({
      userId: job.user_id,
      suggestionId: suggestion.id,
      mimeType: generated.mimeType,
      bytes: generated.bytes,
      jobId: job.id,
      isHero: false,
    });

    await supabase.from("ai_usage").insert({
      user_id: job.user_id,
      job_id: job.id,
      provider: imageGen.generator.id,
      model: imageGen.generator.model,
      operation: "grooming_preview",
      prompt_tokens: null,
      output_tokens: null,
      usage_metadata: asJsonObject({}),
    });

    await supabase
      .from("ai_jobs")
      .update({
        status: "succeeded",
        completed_at: new Date().toISOString(),
        result_reference: asJsonObject({
          preview_id: preview.id,
          suggestion_id: suggestion.id,
          session_id: suggestion.session_id,
        }),
        error: null,
      })
      .eq("id", job.id);

    return {
      ok: true as const,
      previewId: preview.id,
      sessionId: suggestion.session_id,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "preview_failed";
    await markJobFailed(job.id, message);
    return { ok: false as const, error: message };
  }
}

export async function getLatestGroomingSession(viewerId: string) {
  const supabase = await createServerSupabaseClient();
  const { data: session, error } = await supabase
    .from("grooming_sessions")
    .select(SESSION_COLUMNS)
    .eq("user_id", viewerId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!session) return null;
  if (!canAccessGroomingSession(viewerId, session.user_id)) {
    throw new Error("You can only view your own sessions.");
  }
  return getGroomingSessionDetail(viewerId, session.id);
}

export async function getGroomingSessionDetail(
  viewerId: string,
  sessionId: string,
) {
  const supabase = await createServerSupabaseClient();
  const { data: session, error } = await supabase
    .from("grooming_sessions")
    .select(SESSION_COLUMNS)
    .eq("id", sessionId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!session) return null;
  if (!canAccessGroomingSession(viewerId, session.user_id)) {
    throw new Error("You can only view your own sessions.");
  }

  const [{ data: suggestions }, { data: routines }] = await Promise.all([
    supabase
      .from("grooming_suggestions")
      .select(SUGGESTION_COLUMNS)
      .eq("session_id", sessionId)
      .order("rank", { ascending: true }),
    supabase
      .from("grooming_routines")
      .select(ROUTINE_COLUMNS)
      .eq("session_id", sessionId)
      .order("created_at", { ascending: true }),
  ]);

  const suggestionIds = (suggestions ?? []).map((s) => s.id);
  const { data: previews } = suggestionIds.length
    ? await supabase
        .from("grooming_previews")
        .select(PREVIEW_COLUMNS)
        .in("suggestion_id", suggestionIds)
    : { data: [] as never[] };

  const routineIds = (routines ?? []).map((r) => r.id);
  const { data: items } = routineIds.length
    ? await supabase
        .from("grooming_routine_items")
        .select(ROUTINE_ITEM_COLUMNS)
        .in("routine_id", routineIds)
        .order("step_order", { ascending: true })
    : { data: [] as never[] };

  const previewsWithUrls = await Promise.all(
    (previews ?? []).map(async (preview) => {
      const { data: signed } = await supabase.storage
        .from(PREVIEW_BUCKET)
        .createSignedUrl(preview.storage_path, 60 * 60);
      return { ...preview, signedUrl: signed?.signedUrl ?? null };
    }),
  );

  let sourceSignedUrl: string | null = null;
  if (session.source_photo_path) {
    const { data: signed } = await supabase.storage
      .from(USER_PHOTOS_BUCKET)
      .createSignedUrl(session.source_photo_path, 60 * 60);
    sourceSignedUrl = signed?.signedUrl ?? null;
  }

  return {
    session: { ...session, sourceSignedUrl },
    suggestions: suggestions ?? [],
    previews: previewsWithUrls,
    routines: (routines ?? []).map((routine) => ({
      ...routine,
      items: (items ?? []).filter((item) => item.routine_id === routine.id),
    })),
  };
}

export async function retryFailedGroomingJob(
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
  if (!canAccessGroomingJob(viewerId, job.user_id)) {
    throw new Error("You can only retry your own jobs.");
  }
  if (job.status !== "failed") {
    throw new Error("Only failed jobs can be retried.");
  }

  if (job.job_type === "grooming_suggest") {
    const input = job.input_reference as {
      photo_id?: string;
      storage_path?: string;
    };
    return enqueueGroomingSuggest(viewerId, {
      photo_id: input.photo_id,
      storage_path: input.photo_id ? undefined : input.storage_path,
      consent_ai_processing: true,
    });
  }

  if (job.job_type === "grooming_preview") {
    const input = job.input_reference as { suggestion_id?: string };
    if (!input.suggestion_id) throw new Error("Invalid preview job.");
    return enqueueGroomingPreview(viewerId, {
      suggestion_id: input.suggestion_id,
    });
  }

  throw new Error("Unsupported job type.");
}
