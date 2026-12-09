import { publicEnvSchema, readPublicEnv, readServerEnv } from "@/lib/env";

const validPublic = {
  NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "publishable-key",
};

describe("readPublicEnv", () => {
  it("returns the URL and publishable key for valid input", () => {
    expect(readPublicEnv(validPublic)).toEqual(validPublic);
  });

  it("throws a clear error when the URL is missing", () => {
    expect(() =>
      readPublicEnv({
        NEXT_PUBLIC_SUPABASE_URL: undefined,
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "publishable-key",
      }),
    ).toThrow(/Missing or invalid public env/);
  });

  it("does not expose SUPABASE_SECRET_KEY on the public schema", () => {
    expect(publicEnvSchema.shape).not.toHaveProperty("SUPABASE_SECRET_KEY");
  });

  it("does not expose GOOGLE_GEMINI_API_KEY on the public schema", () => {
    expect(publicEnvSchema.shape).not.toHaveProperty("GOOGLE_GEMINI_API_KEY");
  });

  it("does not expose XAI_API_KEY on the public schema", () => {
    expect(publicEnvSchema.shape).not.toHaveProperty("XAI_API_KEY");
  });
});

describe("readServerEnv", () => {
  it("throws when SUPABASE_SECRET_KEY is missing", () => {
    expect(() => readServerEnv(validPublic)).toThrow();
  });

  it("returns the secret key when present", () => {
    expect(
      readServerEnv({
        ...validPublic,
        SUPABASE_SECRET_KEY: "secret-key",
      }),
    ).toEqual({
      ...validPublic,
      SUPABASE_SECRET_KEY: "secret-key",
      VISION_PROVIDER: undefined,
      XAI_API_KEY: undefined,
      XAI_MODEL: undefined,
      XAI_IMAGE_MODEL: undefined,
      GOOGLE_GEMINI_API_KEY: undefined,
      GEMINI_MODEL: undefined,
      GEMINI_IMAGE_MODEL: undefined,
      INTERNAL_RUNNER_TOKEN: undefined,
      APP_URL: undefined,
      SMTP_HOST: undefined,
      SMTP_PORT: undefined,
      SMTP_USER: undefined,
      SMTP_PASS: undefined,
      SMTP_FROM: undefined,
      CRON_SECRET: undefined,
      YOUTUBE_API_KEY: undefined,
      PINTEREST_ACCESS_TOKEN: undefined,
      PINTEREST_APP_ID: undefined,
      PINTEREST_APP_SECRET: undefined,
      AMAZON_ACCESS_KEY: undefined,
      AMAZON_SECRET_KEY: undefined,
      AMAZON_PARTNER_TAG: undefined,
      AMAZON_MARKETPLACE: undefined,
      AMAZON_PAAPI_HOST: undefined,
      AMAZON_PAAPI_REGION: undefined,
    });
  });

  it("accepts optional vision provider and runner settings", () => {
    expect(
      readServerEnv({
        ...validPublic,
        SUPABASE_SECRET_KEY: "secret-key",
        VISION_PROVIDER: "grok",
        XAI_API_KEY: "xai-key",
        XAI_MODEL: "grok-2-vision-1212",
        GOOGLE_GEMINI_API_KEY: "gemini-key",
        GEMINI_MODEL: "gemini-3.5-flash",
        INTERNAL_RUNNER_TOKEN: "runner-token-123456",
        APP_URL: "http://localhost:3000",
      }),
    ).toMatchObject({
      VISION_PROVIDER: "grok",
      XAI_API_KEY: "xai-key",
      XAI_MODEL: "grok-2-vision-1212",
      GOOGLE_GEMINI_API_KEY: "gemini-key",
      GEMINI_MODEL: "gemini-3.5-flash",
      INTERNAL_RUNNER_TOKEN: "runner-token-123456",
      APP_URL: "http://localhost:3000",
    });
  });
});
