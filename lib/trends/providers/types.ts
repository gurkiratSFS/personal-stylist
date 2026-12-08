import type { TrendCategory } from "@/lib/trends/options";
import type { NormalizedTrendDraft } from "@/lib/trends/schemas";

export type TrendProviderId = "youtube" | "pinterest";

export type FetchTrendsInput = {
  category: TrendCategory;
  region: string;
  queryHints: string[];
  max: number;
};

export type ProviderFetchResult = {
  provider: TrendProviderId;
  ok: boolean;
  drafts: NormalizedTrendDraft[];
  error?: string;
  skipped?: boolean;
};

export type TrendProviderAdapter = {
  id: TrendProviderId;
  isConfigured: (
    source?: Record<string, string | undefined>,
  ) => boolean;
  fetchTrends: (input: FetchTrendsInput) => Promise<ProviderFetchResult>;
};
