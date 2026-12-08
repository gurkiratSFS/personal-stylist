import { buildGroomingPreviewUserPrompt } from "@/lib/ai/vision/prompt";
import type {
  GroomingImageGenerator,
  GroomingPreviewInput,
} from "@/lib/ai/vision/provider";

type GrokImageConfig = {
  apiKey: string;
  model: string;
  fetchImpl?: typeof fetch;
};

type InlineImage = { mimeType: string; data: string };

type GrokImageResponse = {
  data?: Array<{
    b64_json?: string | null;
    url?: string | null;
    mime_type?: string | null;
  }>;
  code?: string;
  error?: string | { message?: string };
  message?: string;
};

function formatGrokImageError(
  status: number,
  parsed: GrokImageResponse,
  rawText: string,
) {
  const fromError =
    typeof parsed.error === "string"
      ? parsed.error
      : parsed.error?.message;
  const detail =
    fromError ||
    parsed.message ||
    (parsed.code ? `${parsed.code}` : null) ||
    rawText.slice(0, 300) ||
    `status ${status}`;
  return `Grok image request failed (${status}): ${detail}`;
}

function redactKey(message: string, apiKey: string) {
  return message.split(apiKey).join("[REDACTED]");
}

function toDataUri(image: InlineImage) {
  return `data:${image.mimeType};base64,${image.data}`;
}

async function imageUrlToInlineData(
  imageUrl: string,
  fetchImpl: typeof fetch,
) {
  const response = await fetchImpl(imageUrl);
  if (!response.ok) {
    throw new Error(`Could not load face image (${response.status}).`);
  }
  const mimeType = response.headers.get("content-type") || "image/jpeg";
  const buffer = Buffer.from(await response.arrayBuffer());
  return {
    mimeType: mimeType.split(";")[0] || "image/jpeg",
    data: buffer.toString("base64"),
  };
}

export async function callGrokImageEdit(options: {
  apiKey: string;
  model: string;
  prompt: string;
  images: InlineImage[];
  fetchImpl?: typeof fetch;
  aspectRatio?: string;
}): Promise<InlineImage> {
  const fetchImpl: typeof fetch =
    options.fetchImpl ??
    ((input, init) => {
      if (typeof globalThis.fetch !== "function") {
        throw new Error("fetch is not available in this runtime.");
      }
      return globalThis.fetch(input, init);
    });

  if (options.images.length === 0) {
    throw new Error("At least one reference image is required.");
  }

  // Groq keys look like gsk_*; xAI console keys are typically xai-*.
  if (/^gsk_/i.test(options.apiKey.trim())) {
    throw new Error(
      "XAI_API_KEY looks like a Groq key (gsk_…). Use an xAI key from https://console.x.ai for api.x.ai image edits.",
    );
  }

  const body: Record<string, unknown> = {
    model: options.model,
    prompt: options.prompt,
    response_format: "b64_json",
    n: 1,
  };

  if (options.aspectRatio) {
    body.aspect_ratio = options.aspectRatio;
  }

  // Prefer `images[]` for 2+ refs; single image uses `image.url` (data URI OK).
  if (options.images.length === 1) {
    body.image = {
      url: toDataUri(options.images[0]),
    };
  } else {
    body.images = options.images.map((image) => ({
      url: toDataUri(image),
    }));
  }

  let response: Response;
  try {
    response = await fetchImpl("https://api.x.ai/v1/images/edits", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${options.apiKey}`,
      },
      body: JSON.stringify(body),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Grok image request failed.";
    throw new Error(redactKey(message, options.apiKey));
  }

  const rawText = await response.text();
  let parsed: GrokImageResponse;
  try {
    parsed = JSON.parse(rawText) as GrokImageResponse;
  } catch {
    throw new Error(
      redactKey(
        `Grok image returned non-JSON (${response.status}): ${rawText.slice(0, 200)}`,
        options.apiKey,
      ),
    );
  }

  if (!response.ok) {
    throw new Error(
      redactKey(
        formatGrokImageError(response.status, parsed, rawText),
        options.apiKey,
      ),
    );
  }

  const first = parsed.data?.[0];
  if (first?.b64_json) {
    return {
      mimeType: first.mime_type || "image/png",
      data: first.b64_json,
    };
  }

  if (first?.url) {
    const downloaded = await fetchImpl(first.url);
    if (!downloaded.ok) {
      throw new Error("Could not download the generated Grok image.");
    }
    const mimeType =
      first.mime_type ||
      downloaded.headers.get("content-type")?.split(";")[0] ||
      "image/png";
    const data = Buffer.from(await downloaded.arrayBuffer()).toString("base64");
    return { mimeType, data };
  }

  throw new Error("Grok did not return a preview image.");
}

export function createGrokImageGenerator(
  config: GrokImageConfig,
): GroomingImageGenerator {
  const fetchImpl: typeof fetch =
    config.fetchImpl ??
    ((input, init) => {
      if (typeof globalThis.fetch !== "function") {
        throw new Error("fetch is not available in this runtime.");
      }
      return globalThis.fetch(input, init);
    });

  return {
    id: "grok-image",
    model: config.model,
    async generateGroomingPreview(input: GroomingPreviewInput) {
      const source = await imageUrlToInlineData(input.imageUrl, fetchImpl);
      const image = await callGrokImageEdit({
        apiKey: config.apiKey,
        model: config.model,
        prompt: buildGroomingPreviewUserPrompt(input),
        images: [source],
        fetchImpl,
        aspectRatio: "3:4",
      });
      return {
        mimeType: image.mimeType,
        bytes: Buffer.from(image.data, "base64"),
      };
    },
  };
}
