import { PRODUCT_NAME, PRODUCT_TAGLINE } from "@/lib/brand";

/** Production origin used for sitemap, robots, canonicals, and OG URLs. */
export const DEFAULT_SITE_URL = "https://personalstylist-beep.vercel.app";

export function getSiteUrl(): string {
  const fromEnv = process.env.APP_URL?.trim();
  if (fromEnv) {
    try {
      return new URL(fromEnv).origin;
    } catch {
      // fall through
    }
  }
  return DEFAULT_SITE_URL;
}

export const SITE_NAME = PRODUCT_NAME;

export const DEFAULT_DESCRIPTION =
  "Chat-first AI personal stylist for outfits, wardrobe try-on, color analysis, grooming, shopping, and daily style practice — one private Style DNA with honest scores.";

export const DEFAULT_OG_IMAGE = "/images/hero-editorial.jpg";

export const SITE_TAGLINE = PRODUCT_TAGLINE;

/** Public URLs that should appear in the sitemap. */
export const SITEMAP_ROUTES = [
  { path: "/", changeFrequency: "weekly" as const, priority: 1 },
  { path: "/ai-stylist", changeFrequency: "weekly" as const, priority: 0.95 },
  { path: "/features", changeFrequency: "weekly" as const, priority: 0.9 },
  { path: "/how-it-works", changeFrequency: "monthly" as const, priority: 0.85 },
  { path: "/about", changeFrequency: "monthly" as const, priority: 0.7 },
  { path: "/contact", changeFrequency: "monthly" as const, priority: 0.65 },
  { path: "/privacy", changeFrequency: "yearly" as const, priority: 0.4 },
  { path: "/terms", changeFrequency: "yearly" as const, priority: 0.4 },
  { path: "/signup", changeFrequency: "monthly" as const, priority: 0.8 },
  { path: "/login", changeFrequency: "monthly" as const, priority: 0.5 },
] as const;

/** Path prefixes crawlers should not index (authenticated / private product). */
export const ROBOTS_DISALLOW = [
  "/home",
  "/analyze",
  "/wardrobe",
  "/color",
  "/grooming",
  "/habits",
  "/discover",
  "/profile",
  "/assistant",
  "/shopping",
  "/onboarding",
  "/forgot-password",
  "/update-password",
  "/api/",
] as const;
