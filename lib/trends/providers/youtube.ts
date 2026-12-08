import {
  dedupeByTitleKey,
  isLowQualityYoutubeTitle,
  meetsYoutubeQualityThreshold,
  parseIso8601DurationSeconds,
} from "@/lib/trends/providers/youtube-quality";
import { primarySearchQuery } from "@/lib/trends/queries";
import {
  normalizedTrendDraftSchema,
  type NormalizedTrendDraft,
} from "@/lib/trends/schemas";
import type {
  FetchTrendsInput,
  TrendProviderAdapter,
} from "@/lib/trends/providers/types";

type YoutubeSearchItem = {
  id?: { videoId?: string };
  snippet?: {
    title?: string;
    description?: string;
    publishedAt?: string;
    channelId?: string;
    channelTitle?: string;
    thumbnails?: {
      high?: { url?: string; width?: number; height?: number };
      medium?: { url?: string; width?: number; height?: number };
    };
  };
};

type YoutubeVideoDetails = {
  id?: string;
  snippet?: YoutubeSearchItem["snippet"];
  statistics?: { viewCount?: string; likeCount?: string };
  contentDetails?: { duration?: string };
};

function getYoutubeApiKey(
  source: Record<string, string | undefined> = process.env,
) {
  return source.YOUTUBE_API_KEY?.trim() || null;
}

export function mapYoutubeSearchItem(
  item: YoutubeSearchItem,
  category: FetchTrendsInput["category"],
  region: string,
  extras?: {
    viewCount?: number;
    likeCount?: number;
    durationSeconds?: number;
  },
): NormalizedTrendDraft | null {
  const videoId = item.id?.videoId;
  const snippet = item.snippet;
  if (!videoId || !snippet?.title || !snippet.publishedAt) return null;
  if (isLowQualityYoutubeTitle(snippet.title)) return null;
  if (
    !meetsYoutubeQualityThreshold({
      title: snippet.title,
      description: snippet.description,
      viewCount: extras?.viewCount,
      likeCount: extras?.likeCount,
      durationSeconds: extras?.durationSeconds,
      category,
    })
  ) {
    return null;
  }

  const thumb =
    snippet.thumbnails?.high?.url || snippet.thumbnails?.medium?.url;
  const sourceUrl = `https://www.youtube.com/watch?v=${videoId}`;

  const parsed = normalizedTrendDraftSchema.safeParse({
    provider: "youtube",
    external_key: videoId,
    title: snippet.title.slice(0, 200),
    description: (snippet.description || "").slice(0, 2000),
    category,
    region,
    status: "unknown",
    source_url: sourceUrl,
    published_at: snippet.publishedAt,
    media: thumb
      ? [
          {
            media_type: "video_thumb",
            media_url: thumb,
            width: snippet.thumbnails?.high?.width,
            height: snippet.thumbnails?.high?.height,
          },
        ]
      : [],
    video: {
      platform: "youtube",
      video_id: videoId,
      title: snippet.title.slice(0, 200),
      thumbnail_url: thumb,
      embed_url: `https://www.youtube.com/embed/${videoId}`,
      published_at: snippet.publishedAt,
    },
    source: snippet.channelId
      ? {
          external_id: snippet.channelId,
          name: snippet.channelTitle || "YouTube channel",
          homepage_url: `https://www.youtube.com/channel/${snippet.channelId}`,
        }
      : {
          external_id: "youtube",
          name: "YouTube",
          homepage_url: "https://www.youtube.com",
        },
    raw_metadata: {
      videoId,
      channelId: snippet.channelId ?? null,
      viewCount: extras?.viewCount ?? null,
      likeCount: extras?.likeCount ?? null,
      durationSeconds: extras?.durationSeconds ?? null,
    },
  });

  return parsed.success ? parsed.data : null;
}

async function fetchVideoQualityMap(apiKey: string, videoIds: string[]) {
  if (videoIds.length === 0) return new Map<string, YoutubeVideoDetails>();

  const params = new URLSearchParams({
    part: "snippet,statistics,contentDetails",
    id: videoIds.join(","),
    key: apiKey,
  });
  const response = await fetch(
    `https://www.googleapis.com/youtube/v3/videos?${params.toString()}`,
  );
  const payload = (await response.json()) as {
    items?: YoutubeVideoDetails[];
    error?: { message?: string };
  };
  if (!response.ok) {
    throw new Error(
      payload.error?.message || `YouTube videos.list failed (${response.status}).`,
    );
  }

  const map = new Map<string, YoutubeVideoDetails>();
  for (const item of payload.items ?? []) {
    if (item.id) map.set(item.id, item);
  }
  return map;
}

export const youtubeAdapter: TrendProviderAdapter = {
  id: "youtube",
  isConfigured(source = process.env) {
    return Boolean(getYoutubeApiKey(source));
  },
  async fetchTrends(input) {
    const apiKey = getYoutubeApiKey();
    if (!apiKey) {
      return {
        provider: "youtube",
        ok: false,
        skipped: true,
        drafts: [],
        error: "YOUTUBE_API_KEY is not configured.",
      };
    }

    const query = primarySearchQuery(input.queryHints, input.category);
    const regionCode =
      input.region !== "global" && input.region.length === 2
        ? input.region.toUpperCase()
        : undefined;

    const publishedAfter = new Date();
    publishedAfter.setUTCDate(publishedAfter.getUTCDate() - 90);

    // Over-fetch so quality filters still leave enough drafts per category.
    const searchCount = Math.min(Math.max(input.max * 3, 12), 25);

    const params = new URLSearchParams({
      part: "snippet",
      type: "video",
      maxResults: String(searchCount),
      q: query,
      order: "relevance",
      publishedAfter: publishedAfter.toISOString(),
      videoDuration: "medium",
      safeSearch: "moderate",
      key: apiKey,
    });
    if (regionCode) params.set("regionCode", regionCode);

    try {
      const response = await fetch(
        `https://www.googleapis.com/youtube/v3/search?${params.toString()}`,
      );
      const payload = (await response.json()) as {
        items?: YoutubeSearchItem[];
        error?: { message?: string };
      };

      if (!response.ok) {
        return {
          provider: "youtube",
          ok: false,
          drafts: [],
          error:
            payload.error?.message ||
            `YouTube API failed (${response.status}).`,
        };
      }

      const searchItems = (payload.items ?? []).filter((item) => {
        const title = item.snippet?.title ?? "";
        return item.id?.videoId && !isLowQualityYoutubeTitle(title);
      });

      const details = await fetchVideoQualityMap(
        apiKey,
        searchItems
          .map((item) => item.id?.videoId)
          .filter((id): id is string => Boolean(id)),
      );

      const drafts = dedupeByTitleKey(
        searchItems
          .map((item) => {
            const videoId = item.id?.videoId;
            if (!videoId) return null;
            const detail = details.get(videoId);
            const viewCount = detail?.statistics?.viewCount
              ? Number(detail.statistics.viewCount)
              : undefined;
            const likeCount = detail?.statistics?.likeCount
              ? Number(detail.statistics.likeCount)
              : undefined;
            const durationSeconds = parseIso8601DurationSeconds(
              detail?.contentDetails?.duration,
            );
            // Prefer details snippet when available (cleaner titles).
            const enriched: YoutubeSearchItem = {
              id: { videoId },
              snippet: detail?.snippet ?? item.snippet,
            };
            return mapYoutubeSearchItem(enriched, input.category, input.region, {
              viewCount,
              likeCount,
              durationSeconds,
            });
          })
          .filter((d): d is NormalizedTrendDraft => d != null),
      ).slice(0, input.max);

      return { provider: "youtube", ok: true, drafts };
    } catch (error) {
      return {
        provider: "youtube",
        ok: false,
        drafts: [],
        error: error instanceof Error ? error.message : "YouTube request failed",
      };
    }
  },
};
