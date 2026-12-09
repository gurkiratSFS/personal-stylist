import type { NextConfig } from "next";

function supabaseImageHost(): string | null {
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!raw) return null;
  try {
    return new URL(raw).hostname;
  } catch {
    return null;
  }
}

const supabaseHost = supabaseImageHost();

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      ...(supabaseHost
        ? [
            {
              protocol: "https" as const,
              hostname: supabaseHost,
              pathname: "/storage/v1/object/**",
            },
          ]
        : []),
      {
        protocol: "https" as const,
        hostname: "i.ytimg.com",
        pathname: "/**",
      },
      {
        protocol: "https" as const,
        hostname: "img.youtube.com",
        pathname: "/**",
      },
      {
        protocol: "https" as const,
        hostname: "i.pinimg.com",
        pathname: "/**",
      },
      {
        protocol: "https" as const,
        hostname: "m.media-amazon.com",
        pathname: "/**",
      },
      {
        protocol: "https" as const,
        hostname: "images-na.ssl-images-amazon.com",
        pathname: "/**",
      },
    ],
  },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    // Keep resolution inside the app package so Tailwind/CSS does not
    // flicker against the parent monorepo lockfile on reload.
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
