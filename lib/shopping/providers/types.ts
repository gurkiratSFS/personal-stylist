import type { NormalizedProductDraft } from "@/lib/shopping/schemas";
import type { ShoppingRetailer } from "@/lib/shopping/options";

export type SearchProductsInput = {
  query: string;
  budgetMax?: number;
  currency: string;
  country: string;
  max: number;
};

export type ProviderSearchResult = {
  provider: ShoppingRetailer;
  ok: boolean;
  drafts: NormalizedProductDraft[];
  error?: string;
  skipped?: boolean;
};

export type ShoppingProviderAdapter = {
  id: ShoppingRetailer;
  isConfigured: (
    source?: Record<string, string | undefined>,
  ) => boolean;
  searchProducts: (
    input: SearchProductsInput,
  ) => Promise<ProviderSearchResult>;
};
