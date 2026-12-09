import { z } from "zod";

export const publicEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
});

export const visionProviderSchema = z.enum(["grok", "gemini"]);

export const serverEnvSchema = publicEnvSchema.extend({
  SUPABASE_SECRET_KEY: z.string().min(1),
  VISION_PROVIDER: visionProviderSchema.optional(),
  XAI_API_KEY: z.string().min(1).optional(),
  XAI_MODEL: z.string().min(1).optional(),
  XAI_CHAT_MODEL: z.string().min(1).optional(),
  XAI_IMAGE_MODEL: z.string().min(1).optional(),
  GOOGLE_GEMINI_API_KEY: z.string().min(1).optional(),
  GEMINI_MODEL: z.string().min(1).optional(),
  GEMINI_CHAT_MODEL: z.string().min(1).optional(),
  GEMINI_IMAGE_MODEL: z.string().min(1).optional(),
  INTERNAL_RUNNER_TOKEN: z.string().min(16).optional(),
  APP_URL: z.string().url().optional(),
  SMTP_HOST: z.string().min(1).optional(),
  SMTP_PORT: z.string().min(1).optional(),
  SMTP_USER: z.string().min(1).optional(),
  SMTP_PASS: z.string().min(1).optional(),
  SMTP_FROM: z.string().min(1).optional(),
  CRON_SECRET: z.string().min(16).optional(),
  YOUTUBE_API_KEY: z.string().min(1).optional(),
  PINTEREST_ACCESS_TOKEN: z.string().min(1).optional(),
  PINTEREST_APP_ID: z.string().min(1).optional(),
  PINTEREST_APP_SECRET: z.string().min(1).optional(),
  AMAZON_ACCESS_KEY: z.string().min(1).optional(),
  AMAZON_SECRET_KEY: z.string().min(1).optional(),
  AMAZON_PARTNER_TAG: z.string().min(1).optional(),
  AMAZON_MARKETPLACE: z.string().min(1).optional(),
  AMAZON_PAAPI_HOST: z.string().min(1).optional(),
  AMAZON_PAAPI_REGION: z.string().min(1).optional(),
});

function formatEnvIssues(error: z.ZodError) {
  return error.issues
    .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
    .join("; ");
}

/** Static process.env reads so Next can inline vars for Edge/middleware. */
function livePublicEnv(): Record<string, string | undefined> {
  return {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  };
}

function liveServerEnv(): Record<string, string | undefined> {
  return {
    ...livePublicEnv(),
    SUPABASE_SECRET_KEY: process.env.SUPABASE_SECRET_KEY,
    VISION_PROVIDER: process.env.VISION_PROVIDER || undefined,
    XAI_API_KEY: process.env.XAI_API_KEY || undefined,
    XAI_MODEL: process.env.XAI_MODEL || undefined,
    XAI_CHAT_MODEL: process.env.XAI_CHAT_MODEL || undefined,
    XAI_IMAGE_MODEL: process.env.XAI_IMAGE_MODEL || undefined,
    GOOGLE_GEMINI_API_KEY: process.env.GOOGLE_GEMINI_API_KEY || undefined,
    GEMINI_MODEL: process.env.GEMINI_MODEL || undefined,
    GEMINI_CHAT_MODEL: process.env.GEMINI_CHAT_MODEL || undefined,
    GEMINI_IMAGE_MODEL: process.env.GEMINI_IMAGE_MODEL || undefined,
    INTERNAL_RUNNER_TOKEN: process.env.INTERNAL_RUNNER_TOKEN || undefined,
    APP_URL: process.env.APP_URL || undefined,
    SMTP_HOST: process.env.SMTP_HOST || undefined,
    SMTP_PORT: process.env.SMTP_PORT || undefined,
    SMTP_USER: process.env.SMTP_USER || undefined,
    SMTP_PASS: process.env.SMTP_PASS || undefined,
    SMTP_FROM: process.env.SMTP_FROM || undefined,
    CRON_SECRET: process.env.CRON_SECRET || undefined,
    YOUTUBE_API_KEY: process.env.YOUTUBE_API_KEY || undefined,
    PINTEREST_ACCESS_TOKEN: process.env.PINTEREST_ACCESS_TOKEN || undefined,
    PINTEREST_APP_ID: process.env.PINTEREST_APP_ID || undefined,
    PINTEREST_APP_SECRET: process.env.PINTEREST_APP_SECRET || undefined,
    AMAZON_ACCESS_KEY: process.env.AMAZON_ACCESS_KEY || undefined,
    AMAZON_SECRET_KEY: process.env.AMAZON_SECRET_KEY || undefined,
    AMAZON_PARTNER_TAG: process.env.AMAZON_PARTNER_TAG || undefined,
    AMAZON_MARKETPLACE: process.env.AMAZON_MARKETPLACE || undefined,
    AMAZON_PAAPI_HOST: process.env.AMAZON_PAAPI_HOST || undefined,
    AMAZON_PAAPI_REGION: process.env.AMAZON_PAAPI_REGION || undefined,
  };
}

export function readPublicEnv(source?: Record<string, string | undefined>) {
  const values = source
    ? {
        NEXT_PUBLIC_SUPABASE_URL: source.NEXT_PUBLIC_SUPABASE_URL,
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
          source.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      }
    : livePublicEnv();
  const parsed = publicEnvSchema.safeParse(values);
  if (!parsed.success) {
    throw new Error(
      `Missing or invalid public env (${formatEnvIssues(parsed.error)}). Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.`,
    );
  }
  return parsed.data;
}

export function readServerEnv(source?: Record<string, string | undefined>) {
  const values = source
    ? {
        NEXT_PUBLIC_SUPABASE_URL: source.NEXT_PUBLIC_SUPABASE_URL,
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
          source.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
        SUPABASE_SECRET_KEY: source.SUPABASE_SECRET_KEY,
        VISION_PROVIDER: source.VISION_PROVIDER || undefined,
        XAI_API_KEY: source.XAI_API_KEY || undefined,
        XAI_MODEL: source.XAI_MODEL || undefined,
        XAI_CHAT_MODEL: source.XAI_CHAT_MODEL || undefined,
        XAI_IMAGE_MODEL: source.XAI_IMAGE_MODEL || undefined,
        GOOGLE_GEMINI_API_KEY: source.GOOGLE_GEMINI_API_KEY || undefined,
        GEMINI_MODEL: source.GEMINI_MODEL || undefined,
        GEMINI_CHAT_MODEL: source.GEMINI_CHAT_MODEL || undefined,
        GEMINI_IMAGE_MODEL: source.GEMINI_IMAGE_MODEL || undefined,
        INTERNAL_RUNNER_TOKEN: source.INTERNAL_RUNNER_TOKEN || undefined,
        APP_URL: source.APP_URL || undefined,
        SMTP_HOST: source.SMTP_HOST || undefined,
        SMTP_PORT: source.SMTP_PORT || undefined,
        SMTP_USER: source.SMTP_USER || undefined,
        SMTP_PASS: source.SMTP_PASS || undefined,
        SMTP_FROM: source.SMTP_FROM || undefined,
        CRON_SECRET: source.CRON_SECRET || undefined,
        YOUTUBE_API_KEY: source.YOUTUBE_API_KEY || undefined,
        PINTEREST_ACCESS_TOKEN: source.PINTEREST_ACCESS_TOKEN || undefined,
        PINTEREST_APP_ID: source.PINTEREST_APP_ID || undefined,
        PINTEREST_APP_SECRET: source.PINTEREST_APP_SECRET || undefined,
        AMAZON_ACCESS_KEY: source.AMAZON_ACCESS_KEY || undefined,
        AMAZON_SECRET_KEY: source.AMAZON_SECRET_KEY || undefined,
        AMAZON_PARTNER_TAG: source.AMAZON_PARTNER_TAG || undefined,
        AMAZON_MARKETPLACE: source.AMAZON_MARKETPLACE || undefined,
        AMAZON_PAAPI_HOST: source.AMAZON_PAAPI_HOST || undefined,
        AMAZON_PAAPI_REGION: source.AMAZON_PAAPI_REGION || undefined,
      }
    : liveServerEnv();
  const parsed = serverEnvSchema.safeParse(values);
  if (!parsed.success) {
    throw new Error(
      `Missing or invalid server env (${formatEnvIssues(parsed.error)}).`,
    );
  }
  return parsed.data;
}

export type VisionProvider = z.infer<typeof visionProviderSchema>;

export function getVisionProvider(
  source: Record<string, string | undefined> = process.env,
): VisionProvider {
  const raw = source.VISION_PROVIDER?.trim().toLowerCase();
  if (raw === "gemini") return "gemini";
  return "grok";
}

export function getXaiApiKey(
  source: Record<string, string | undefined> = process.env,
) {
  const value = source.XAI_API_KEY?.trim();
  return value || null;
}

export function getXaiModel(
  source: Record<string, string | undefined> = process.env,
) {
  return source.XAI_MODEL?.trim() || "grok-2-vision-1212";
}

export function getXaiImageModel(
  source: Record<string, string | undefined> = process.env,
) {
  return source.XAI_IMAGE_MODEL?.trim() || "grok-imagine-image-2.0";
}

export function getXaiChatModel(
  source: Record<string, string | undefined> = process.env,
) {
  return source.XAI_CHAT_MODEL?.trim() || "grok-4-1-fast-reasoning";
}

/** Chat follows the same provider switch as vision (`VISION_PROVIDER`). */
export function getChatProvider(
  source: Record<string, string | undefined> = process.env,
): VisionProvider {
  return getVisionProvider(source);
}

export function getGeminiApiKey(
  source: Record<string, string | undefined> = process.env,
) {
  const value = source.GOOGLE_GEMINI_API_KEY?.trim();
  return value || null;
}

export function getGeminiModel(
  source: Record<string, string | undefined> = process.env,
) {
  return source.GEMINI_MODEL?.trim() || "gemini-3.5-flash";
}

export function getGeminiChatModel(
  source: Record<string, string | undefined> = process.env,
) {
  return (
    source.GEMINI_CHAT_MODEL?.trim() ||
    source.GEMINI_MODEL?.trim() ||
    "gemini-3.5-flash"
  );
}

export function isChatConfigured(
  source: Record<string, string | undefined> = process.env,
) {
  return getChatProvider(source) === "gemini"
    ? Boolean(getGeminiApiKey(source))
    : Boolean(getXaiApiKey(source));
}

export function getGeminiImageModel(
  source: Record<string, string | undefined> = process.env,
) {
  return source.GEMINI_IMAGE_MODEL?.trim() || "gemini-2.5-flash-image";
}

export function getVisionApiKey(
  source: Record<string, string | undefined> = process.env,
) {
  return getVisionProvider(source) === "gemini"
    ? getGeminiApiKey(source)
    : getXaiApiKey(source);
}

export function getVisionModel(
  source: Record<string, string | undefined> = process.env,
) {
  return getVisionProvider(source) === "gemini"
    ? getGeminiModel(source)
    : getXaiModel(source);
}

export function getVisionImageModel(
  source: Record<string, string | undefined> = process.env,
) {
  return getVisionProvider(source) === "gemini"
    ? getGeminiImageModel(source)
    : getXaiImageModel(source);
}

export function getInternalRunnerToken(
  source: Record<string, string | undefined> = process.env,
) {
  const value = source.INTERNAL_RUNNER_TOKEN?.trim();
  if (value) return value;
  if (process.env.NODE_ENV !== "production") {
    return "dev-internal-runner-token";
  }
  return null;
}

export function getAppUrl(
  source: Record<string, string | undefined> = process.env,
) {
  return source.APP_URL?.trim() || "http://localhost:3000";
}

export function getCronSecret(
  source: Record<string, string | undefined> = process.env,
) {
  const value = source.CRON_SECRET?.trim();
  if (value) return value;
  // Dev convenience only when reading live process.env (not explicit override objects).
  if (source === process.env && process.env.NODE_ENV !== "production") {
    return "dev-cron-secret-token";
  }
  return null;
}

export type SmtpConfig = {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
};

export function getYoutubeApiKey(
  source: Record<string, string | undefined> = process.env,
) {
  return source.YOUTUBE_API_KEY?.trim() || null;
}

export function getPinterestAccessToken(
  source: Record<string, string | undefined> = process.env,
) {
  return source.PINTEREST_ACCESS_TOKEN?.trim() || null;
}

export function getAmazonAccessKey(
  source: Record<string, string | undefined> = process.env,
) {
  return source.AMAZON_ACCESS_KEY?.trim() || null;
}

export function getAmazonPartnerTag(
  source: Record<string, string | undefined> = process.env,
) {
  return source.AMAZON_PARTNER_TAG?.trim() || null;
}

export function getSmtpConfig(
  source: Record<string, string | undefined> = process.env,
): SmtpConfig | null {
  const host = source.SMTP_HOST?.trim();
  const portRaw = source.SMTP_PORT?.trim();
  const user = source.SMTP_USER?.trim();
  const pass = source.SMTP_PASS?.trim();
  const from = source.SMTP_FROM?.trim();
  if (!host || !portRaw || !user || !pass || !from) return null;
  const port = Number(portRaw);
  if (!Number.isFinite(port) || port <= 0) return null;
  return { host, port, user, pass, from };
}
