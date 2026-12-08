import { primarySearchQuery } from "@/lib/trends/queries";
import {
  normalizedTrendDraftSchema,
  type NormalizedTrendDraft,
} from "@/lib/trends/schemas";
import type {
  FetchTrendsInput,
  TrendProviderAdapter,
} from "@/lib/trends/providers/types";

type PinterestPin = {
  id?: string;
  title?: string | null;
  description?: string | null;
  link?: string | null;
  created_at?: string;
  media?: {
    images?: {
      originals?: { url?: string; width?: number; height?: number };
      "600x"?: { url?: string; width?: number; height?: number };
    };
  };
  board_owner?: { username?: string };
};

function getPinterestToken(
  source: Record<string, string | undefined> = process.env,
) {
  return source.PINTEREST_ACCESS_TOKEN?.trim() || null;
}

export function mapPinterestPin(
  pin: PinterestPin,
  category: FetchTrendsInput["category"],
  region: string,
): NormalizedTrendDraft | null {
  if (!pin.id || !pin.created_at) return null;
  const image =
    pin.media?.images?.originals?.url || pin.media?.images?.["600x"]?.url;
  const sourceUrl =
    pin.link?.trim() || `https://www.pinterest.com/pin/${pin.id}/`;
  if (!sourceUrl) return null;

  const title =
    (pin.title || pin.description || "Pinterest inspiration").slice(0, 200) ||
    "Pinterest inspiration";

  const parsed = normalizedTrendDraftSchema.safeParse({
    provider: "pinterest",
    external_key: pin.id,
    title,
    description: (pin.description || "").slice(0, 2000),
    category,
    region,
    status: "unknown",
    source_url: sourceUrl,
    published_at: pin.created_at,
    media: image
      ? [
          {
            media_type: "image",
            media_url: image,
            width: pin.media?.images?.originals?.width,
            height: pin.media?.images?.originals?.height,
          },
        ]
      : [],
    source: {
      external_id: pin.board_owner?.username || "pinterest",
      name: pin.board_owner?.username
        ? `@${pin.board_owner.username}`
        : "Pinterest",
      homepage_url: pin.board_owner?.username
        ? `https://www.pinterest.com/${pin.board_owner.username}/`
        : "https://www.pinterest.com",
    },
    raw_metadata: { pinId: pin.id },
  });

  return parsed.success ? parsed.data : null;
}

export const pinterestAdapter: TrendProviderAdapter = {
  id: "pinterest",
  isConfigured(source = process.env) {
    return Boolean(getPinterestToken(source));
  },
  async fetchTrends(input) {
    const token = getPinterestToken();
    if (!token) {
      return {
        provider: "pinterest",
        ok: false,
        skipped: true,
        drafts: [],
        error: "PINTEREST_ACCESS_TOKEN is not configured.",
      };
    }

    const query = primarySearchQuery(input.queryHints, input.category);
    const params = new URLSearchParams({
      query,
      page_size: String(Math.min(Math.max(input.max, 1), 15)),
    });

    try {
      // Pinterest API v5 search endpoint (requires approved app + token scopes).
      const response = await fetch(
        `https://api.pinterest.com/v5/search/pins?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );
      const payload = (await response.json()) as {
        items?: PinterestPin[];
        message?: string;
        message_detail?: string;
      };

      if (!response.ok) {
        return {
          provider: "pinterest",
          ok: false,
          drafts: [],
          error:
            payload.message_detail ||
            payload.message ||
            `Pinterest API failed (${response.status}).`,
        };
      }

      const drafts = (payload.items ?? [])
        .map((pin) => mapPinterestPin(pin, input.category, input.region))
        .filter((d): d is NormalizedTrendDraft => d != null);

      return { provider: "pinterest", ok: true, drafts };
    } catch (error) {
      return {
        provider: "pinterest",
        ok: false,
        drafts: [],
        error:
          error instanceof Error ? error.message : "Pinterest request failed",
      };
    }
  },
};
