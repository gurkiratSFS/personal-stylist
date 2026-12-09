import { amazonAdapter } from "@/lib/shopping/providers/amazon";
import { flipkartAdapter } from "@/lib/shopping/providers/flipkart";
import { myntraAdapter } from "@/lib/shopping/providers/myntra";
import type { ShoppingProviderAdapter } from "@/lib/shopping/providers/types";

export const SHOPPING_PROVIDERS_REGISTRY: ShoppingProviderAdapter[] = [
  amazonAdapter,
  flipkartAdapter,
  myntraAdapter,
];

export function getConfiguredShoppingProviders(
  source: Record<string, string | undefined> = process.env,
) {
  return SHOPPING_PROVIDERS_REGISTRY.filter((adapter) =>
    adapter.isConfigured(source),
  );
}

export function getShoppingProviderStatus(
  source: Record<string, string | undefined> = process.env,
) {
  return SHOPPING_PROVIDERS_REGISTRY.map((adapter) => ({
    id: adapter.id,
    configured: adapter.isConfigured(source),
  }));
}
