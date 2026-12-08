import type { Json } from "@/lib/database.types";
import {
  getGeminiApiKey,
  getGeminiModel,
  getVisionProvider,
  getXaiApiKey,
  getXaiModel,
} from "@/lib/env";
import { HabitsError } from "@/lib/habits/errors";
import { weeklyChallengeReportSchema } from "@/lib/habits/schemas";
import { isoWeekKey } from "@/lib/habits/scheduling";
import { enrollChallenge, getProfileTimezone } from "@/lib/habits/service";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";

type JsonObject = Exclude<Json, string | number | boolean | null | Json[]>;

function asJsonObject(value: Record<string, unknown>): JsonObject {
  return value as JsonObject;
}

const WEEKLY_RESPONSE_SCHEMA_GEMINI = {
  type: "OBJECT",
  properties: {
    title: { type: "STRING" },
    description: { type: "STRING" },
    category: { type: "STRING" },
    points_reward: { type: "NUMBER" },
  },
  required: ["title", "description", "category", "points_reward"],
} as const;

const WEEKLY_RESPONSE_SCHEMA_GROK = {
  type: "object",
  additionalProperties: false,
  properties: {
    title: { type: "string" },
    description: { type: "string" },
    category: { type: "string" },
    points_reward: { type: "number" },
  },
  required: ["title", "description", "category", "points_reward"],
} as const;

function weeklyChallengePrompt(context: {
  preferredStyles: string[];
  lifestyle: string | null;
  groomingNotes: string | null;
  undertone: string | null;
  colorSummary: string | null;
  calendarGap: boolean;
  unfinishedRoutineHint: boolean;
  latestImprovement: string | null;
}) {
  return `Create one encouraging weekly style/grooming practice challenge for the DAILOOM app.
Rules:
- Non-medical, non-diagnostic language only.
- Specific and doable in one week.
- Prefer challenges that use the user's real modules (wardrobe, color, grooming routines).
- category must be one of: style, grooming, wellness, color.
- points_reward between 30 and 60.

User context:
Preferred styles: ${context.preferredStyles.join(", ") || "not set"}
Lifestyle: ${context.lifestyle || "not set"}
Grooming notes: ${context.groomingNotes || "not set"}
Color undertone: ${context.undertone || "not set"}
Color summary: ${context.colorSummary || "not set"}
Calendar gap this period: ${context.calendarGap ? "yes — no looks planned" : "no"}
Has grooming routine steps: ${context.unfinishedRoutineHint ? "yes" : "no"}
Latest outfit improvement to practice: ${context.latestImprovement || "not set"}

Respond with JSON only.`;
}

async function generateWeeklyChallenge(context: {
  preferredStyles: string[];
  lifestyle: string | null;
  groomingNotes: string | null;
  undertone: string | null;
  colorSummary: string | null;
  calendarGap: boolean;
  unfinishedRoutineHint: boolean;
  latestImprovement: string | null;
}): Promise<{
  title: string;
  description: string;
  category: string;
  points_reward: number;
}> {
  const prompt = weeklyChallengePrompt(context);
  const provider = getVisionProvider();

  if (provider === "gemini") {
    const apiKey = getGeminiApiKey();
    if (!apiKey) throw new HabitsError("missing_key");
    const model = getGeminiModel();
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${apiKey}`;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: WEEKLY_RESPONSE_SCHEMA_GEMINI,
          temperature: 0.6,
        },
      }),
    });
    const raw = await response.text();
    if (!response.ok) {
      throw new HabitsError(`Weekly challenge failed (${response.status}).`);
    }
    const parsed = JSON.parse(raw) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = parsed.candidates?.[0]?.content?.parts
      ?.map((p) => p.text || "")
      .join("")
      .trim();
    if (!text) throw new HabitsError("Empty weekly challenge response.");
    return weeklyChallengeReportSchema.parse(JSON.parse(text));
  }

  const apiKey = getXaiApiKey();
  if (!apiKey) throw new HabitsError("missing_key");
  const response = await fetch("https://api.x.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: getXaiModel(),
      temperature: 0.6,
      messages: [{ role: "user", content: prompt }],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "weekly_challenge",
          schema: WEEKLY_RESPONSE_SCHEMA_GROK,
          strict: true,
        },
      },
    }),
  });
  const raw = await response.text();
  if (!response.ok) {
    throw new HabitsError(`Weekly challenge failed (${response.status}).`);
  }
  const parsed = JSON.parse(raw) as {
    choices?: Array<{ message?: { content?: string | null } }>;
  };
  const text = parsed.choices?.[0]?.message?.content?.trim();
  if (!text) throw new HabitsError("Empty weekly challenge response.");
  return weeklyChallengeReportSchema.parse(JSON.parse(text));
}

async function loadStyleBits(userId: string) {
  const supabase = createServiceSupabaseClient();
  const [
    { data: style },
    { data: color },
    { count: plannedCount },
    { count: routineItemCount },
    { data: latestAnalysis },
  ] = await Promise.all([
    supabase
      .from("style_profiles")
      .select("preferred_styles, lifestyle, grooming_notes")
      .eq("user_id", userId)
      .maybeSingle(),
    supabase
      .from("color_profiles")
      .select("undertone_estimate, undertone_override, summary")
      .eq("user_id", userId)
      .maybeSingle(),
    supabase
      .from("outfit_calendar")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId),
    supabase
      .from("grooming_routine_items")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId),
    supabase
      .from("outfit_analyses")
      .select("improvements, summary")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const improvement =
    Array.isArray(latestAnalysis?.improvements) &&
    latestAnalysis.improvements[0]
      ? String(latestAnalysis.improvements[0])
      : null;

  return {
    preferredStyles: style?.preferred_styles ?? [],
    lifestyle: style?.lifestyle ?? null,
    groomingNotes: style?.grooming_notes ?? null,
    undertone:
      color?.undertone_override || color?.undertone_estimate || null,
    colorSummary: color?.summary ?? null,
    calendarGap: (plannedCount ?? 0) === 0,
    unfinishedRoutineHint: (routineItemCount ?? 0) > 0,
    latestImprovement: improvement,
  };
}

export async function enqueueWeeklyChallenge(userId: string) {
  const supabase = createServiceSupabaseClient();
  const timezone = await getProfileTimezone(userId);
  const weekKey = isoWeekKey(new Date(), timezone);

  const { data: job, error } = await supabase
    .from("ai_jobs")
    .insert({
      user_id: userId,
      job_type: "habits_weekly_challenge",
      status: "queued",
      input_reference: asJsonObject({ week_key: weekKey }),
    })
    .select("id")
    .single();

  if (error || !job) {
    throw new HabitsError(error?.message || "Could not enqueue weekly challenge.");
  }
  return { jobId: job.id, weekKey };
}

export async function processWeeklyChallengeJob(jobId: string) {
  const supabase = createServiceSupabaseClient();
  const { data: job, error } = await supabase
    .from("ai_jobs")
    .select("id, user_id, job_type, status, input_reference")
    .eq("id", jobId)
    .maybeSingle();

  if (error || !job) throw new HabitsError("Job not found");
  if (job.job_type !== "habits_weekly_challenge") {
    throw new HabitsError("Unexpected job type");
  }
  if (job.status === "succeeded") {
    return { ok: true as const, already: true };
  }

  await supabase
    .from("ai_jobs")
    .update({
      status: "running",
      started_at: new Date().toISOString(),
      error: null,
    })
    .eq("id", jobId);

  try {
    const timezone = await getProfileTimezone(job.user_id);
    const weekKey = isoWeekKey(new Date(), timezone);
    let challengeId: string;
    let source: "ai" | "seed" = "seed";

    try {
      const bits = await loadStyleBits(job.user_id);
      const generated = await generateWeeklyChallenge(bits);
      const slug = `ai-weekly-${job.user_id.slice(0, 8)}-${weekKey}`.toLowerCase();
      const { data: created, error: createError } = await supabase
        .from("challenges")
        .upsert(
          {
            slug,
            title: generated.title,
            description: generated.description,
            category: generated.category,
            cadence: "weekly",
            points_reward: generated.points_reward,
            is_active: true,
            source: "ai",
            completion_mode: "verified_event",
            verification_event:
              generated.category === "grooming"
                ? "grooming_routine_step"
                : generated.category === "color"
                  ? "color_analysis"
                  : "outfit_analysis",
            action_href:
              generated.category === "grooming"
                ? "/grooming/routines"
                : generated.category === "color"
                  ? "/color/explore"
                  : "/analyze?new=1",
            action_label:
              generated.category === "grooming"
                ? "Check off a routine step"
                : generated.category === "color"
                  ? "Explore your palette"
                  : "Analyze a look",
          },
          { onConflict: "slug" },
        )
        .select("id")
        .single();
      if (createError || !created) {
        throw new HabitsError(createError?.message || "Could not save AI challenge.");
      }
      challengeId = created.id;
      source = "ai";
    } catch (aiError) {
      console.warn(
        "[habits-weekly] AI unavailable, using seed fallback:",
        aiError instanceof Error ? aiError.message : aiError,
      );
      const { data: seeds } = await supabase
        .from("challenges")
        .select("id")
        .eq("is_active", true)
        .eq("cadence", "weekly")
        .eq("source", "seed");
      if (!seeds?.length) {
        throw new HabitsError("No weekly seed challenges available.");
      }
      const pick = seeds[Math.floor(Math.random() * seeds.length)]!;
      challengeId = pick.id;
      source = "seed";
    }

    const enrollment = await enrollChallenge(job.user_id, {
      challenge_id: challengeId,
    });

    await supabase
      .from("ai_jobs")
      .update({
        status: "succeeded",
        completed_at: new Date().toISOString(),
        result_reference: asJsonObject({
          challenge_id: challengeId,
          user_challenge_id: enrollment.id,
          source,
          week_key: weekKey,
        }),
      })
      .eq("id", jobId);

    return { ok: true as const, challengeId, source };
  } catch (error) {
    const message =
      error instanceof Error ? error.message.slice(0, 400) : "Processing failed";
    await supabase
      .from("ai_jobs")
      .update({
        status: "failed",
        error: message,
        completed_at: new Date().toISOString(),
      })
      .eq("id", jobId);
    return { ok: false as const, error: message };
  }
}

export async function triggerHabitsJob(jobId: string) {
  const { getAppUrl, getInternalRunnerToken } = await import("@/lib/env");
  const token = getInternalRunnerToken();
  if (!token) {
    console.error("[habits-runner] INTERNAL_RUNNER_TOKEN is not configured.");
    return { ok: false as const, error: "missing_runner_token" };
  }
  const base = getAppUrl();
  const url = `${base.replace(/\/$/, "")}/api/ai/habits/run?job=${encodeURIComponent(jobId)}`;
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });
    if (!response.ok) {
      const text = await response.text().catch(() => "");
      console.error(
        `[habits-runner] job ${jobId} failed (${response.status}): ${text.slice(0, 200)}`,
      );
      return { ok: false as const, error: "runner_failed" };
    }
    return { ok: true as const };
  } catch (error) {
    console.error(
      `[habits-runner] job ${jobId} request error:`,
      error instanceof Error ? error.message : error,
    );
    return { ok: false as const, error: "runner_request_failed" };
  }
}
