import { pinterestAdapter } from "@/lib/trends/providers/pinterest";
import type { TrendProviderAdapter } from "@/lib/trends/providers/types";
import { youtubeAdapter } from "@/lib/trends/providers/youtube";

export const TREND_PROVIDERS_REGISTRY: TrendProviderAdapter[] = [
  youtubeAdapter,
  pinterestAdapter,
];

export function getConfiguredTrendProviders(
  source: Record<string, string | undefined> = process.env,
) {
  return TREND_PROVIDERS_REGISTRY.filter((adapter) =>
    adapter.isConfigured(source),
  );
}

export function getTrendProviderStatus(
  source: Record<string, string | undefined> = process.env,
) {
  return TREND_PROVIDERS_REGISTRY.map((adapter) => ({
    id: adapter.id,
    configured: adapter.isConfigured(source),
  }));
}
