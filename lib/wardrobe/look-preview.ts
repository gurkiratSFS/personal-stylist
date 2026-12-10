import { callGrokImageEdit } from "@/lib/ai/vision/grok-image";
import {
  getGeminiApiKey,
  getGeminiImageModel,
  getVisionProvider,
  getXaiApiKey,
  getXaiImageModel,
} from "@/lib/env";
import { getAppearanceProfileForUser } from "@/lib/style-profile/service";
import { labelFor as styleLabel } from "@/lib/style-profile/options";
import {
  FIT_PREFERENCES,
  GENDER_PRESENTATIONS,
} from "@/lib/style-profile/options";
import { USER_PHOTOS_BUCKET } from "@/lib/photos/service";
import { getColorProfileForUser } from "@/lib/color/service";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const WARDROBE_IMAGES_BUCKET = "wardrobe-images";

/** Gemini Flash Image accepts at most 3; Grok edits accept up to 5. */
const GEMINI_MAX_PROMPT_IMAGES = 3;
const GROK_MAX_PROMPT_IMAGES = 5;
const GEMINI_IMAGE_MODELS = [
  "gemini-2.5-flash-image",
  "gemini-2.5-flash-image-preview",
] as const;

type GeminiPart = {
  text?: string;
  inlineData?: { mimeType?: string; data?: string };
  inline_data?: { mime_type?: string; data?: string };
};

type InlineImage = { mimeType: string; data: string };

export function lookPreviewPrefix(combinationId: string) {
  return `${combinationId}.`;
}

export function extensionForMime(mimeType: string) {
  if (mimeType.includes("png")) return "png";
  if (mimeType.includes("webp")) return "webp";
  return "jpg";
}

export function buildLookPreviewPrompt(input: {
  undertone: string;
  structure: string;
  presentation: string;
  fit: string;
  garmentCount: number;
  hasReference: boolean;
}) {
  const reference = input.hasReference
    ? " The last image is a private proportion and tone reference only. Match visible skin tone and body structure. Do not reproduce a face, identity, or likeness."
    : "";

  return [
    "Create one studio fashion image of a featureless dress-form mannequin wearing the clothing in the garment photos.",
    `Use the ${input.garmentCount} garment photo${input.garmentCount === 1 ? "" : "s"} and no extra clothing.`,
    `Mannequin surface tone: ${input.undertone}.`,
    `Body structure: ${input.structure}.`,
    `Presentation: ${input.presentation}.`,
    `Fit: ${input.fit}.`,
    "Full body, front view, soft neutral background, no text, no real person's face, no watermark.",
    reference,
  ]
    .filter(Boolean)
    .join(" ");
}

export function toUserFacingTryOnError(error: string | null | undefined) {
  const message = error?.trim() || "Could not create the try-on.";
  const lower = message.toLowerCase();

  if (
    /try-on|mannequin|piece|look not found|clothing photo|did not come back|could not open the try-on|add at least one/i.test(
      lower,
    )
  ) {
    return message;
  }
  if (/api key|permission denied|unauthorized|401|403/i.test(message)) {
    return "Try-on isn’t available with the current AI key. Check XAI_API_KEY or GOOGLE_GEMINI_API_KEY for your VISION_PROVIDER.";
  }
  if (
    /models\/|unknown model|unsupported|does not support|404/i.test(message) ||
    /model .+ not found/i.test(message)
  ) {
    return "The image model for try-on isn’t available on this key yet.";
  }
  if (
    /quota|rate limit|resource exhausted|429|free[_ ]?tier|Failed after \d+ attempts|AI_APICallError|billing details|high demand|overloaded|503/i.test(
      message,
    )
  ) {
    return "The image service is at capacity. Please try again in a minute.";
  }
  if (/safety|blocked|finishreason/i.test(message)) {
    return "The try-on was blocked by a safety filter. Try different piece photos.";
  }
  if (/too many|maximum.*image|at most \d+ image/i.test(message)) {
    return "This look has too many photos for one try-on. Keep the look to three pieces.";
  }
  return "We couldn’t create the try-on right now. Please try again in a moment.";
}

async function inlineFromUrl(url: string) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Could not load a clothing photo for the try-on.");
  }
  const mimeType = (response.headers.get("content-type") || "image/jpeg").split(
    ";",
  )[0];
  const data = Buffer.from(await response.arrayBuffer()).toString("base64");
  return { mimeType, data };
}

function imageFromParts(parts: GeminiPart[]) {
  for (const part of parts) {
    const mimeType = part.inlineData?.mimeType || part.inline_data?.mime_type;
    const data = part.inlineData?.data || part.inline_data?.data;
    if (mimeType?.startsWith("image/") && data) {
      return { mimeType, data };
    }
  }
  return null;
}

async function callGeminiImageModel(options: {
  apiKey: string;
  model: string;
  prompt: string;
  images: InlineImage[];
}) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(options.model)}:generateContent?key=${options.apiKey}`;
  const body = {
    contents: [
      {
        role: "user",
        parts: [
          { text: options.prompt },
          ...options.images.map((image) => ({
            inlineData: { mimeType: image.mimeType, data: image.data },
          })),
        ],
      },
    ],
    generationConfig: {
      responseModalities: ["TEXT", "IMAGE"],
      imageConfig: {
        aspectRatio: "3:4",
      },
    },
  };

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const payload = (await response.json()) as {
    error?: { message?: string; status?: string; code?: number };
    candidates?: Array<{
      finishReason?: string;
      content?: { parts?: GeminiPart[] };
    }>;
  };

  if (!response.ok) {
    throw new Error(
      payload.error?.message ||
        `Try-on image failed (${response.status}).`,
    );
  }

  const candidate = payload.candidates?.[0];
  if (candidate?.finishReason && /safety|block|prohibited/i.test(candidate.finishReason)) {
    throw new Error(`SAFETY: finishReason ${candidate.finishReason}`);
  }

  const image = imageFromParts(candidate?.content?.parts ?? []);
  if (!image) {
    throw new Error("The try-on image did not come back. Please try again.");
  }
  return image;
}

async function generateTryOnImage(options: {
  prompt: string;
  images: InlineImage[];
}) {
  const provider = getVisionProvider();

  if (provider === "gemini") {
    const apiKey = getGeminiApiKey();
    if (!apiKey) {
      throw new Error("Try-on images aren’t available right now.");
    }
    const preferred = getGeminiImageModel();
    const models = Array.from(
      new Set([preferred, ...GEMINI_IMAGE_MODELS]),
    );
    let lastError: string | null = null;
    for (const model of models) {
      try {
        return await callGeminiImageModel({
          apiKey,
          model,
          prompt: options.prompt,
          images: options.images,
        });
      } catch (error) {
        lastError =
          error instanceof Error ? error.message : "Try-on image failed.";
        if (!/not found|unsupported|does not support|unknown model|404/i.test(lastError)) {
          throw new Error(lastError);
        }
      }
    }
    throw new Error(
      lastError || "The try-on image did not come back. Please try again.",
    );
  }

  const apiKey = getXaiApiKey();
  if (!apiKey) {
    throw new Error("Try-on images aren’t available right now.");
  }
  return callGrokImageEdit({
    apiKey,
    model: getXaiImageModel(),
    prompt: options.prompt,
    images: options.images,
    aspectRatio: "3:4",
  });
}

export async function generateLookPreview(viewerId: string, combinationId: string) {
  const provider = getVisionProvider();
  const apiKey =
    provider === "gemini" ? getGeminiApiKey() : getXaiApiKey();
  if (!apiKey) {
    throw new Error("Try-on images aren’t available right now.");
  }
  const maxPromptImages =
    provider === "gemini" ? GEMINI_MAX_PROMPT_IMAGES : GROK_MAX_PROMPT_IMAGES;

  const supabase = await createServerSupabaseClient();
  const { data: combo, error: comboError } = await supabase
    .from("outfit_combinations")
    .select("id, user_id")
    .eq("id", combinationId)
    .maybeSingle();

  if (comboError) throw new Error(comboError.message);
  if (!combo || combo.user_id !== viewerId) {
    throw new Error("Look not found.");
  }

  const { data: links, error: linkError } = await supabase
    .from("outfit_combination_items")
    .select("wardrobe_item_id, sort_order")
    .eq("combination_id", combinationId)
    .eq("user_id", viewerId)
    .order("sort_order", { ascending: true });

  if (linkError) throw new Error(linkError.message);
  const itemIds = (links ?? []).map((link) => link.wardrobe_item_id);
  if (itemIds.length === 0) {
    throw new Error("Add at least one piece before creating a try-on.");
  }

  const { data: items, error: itemError } = await supabase
    .from("wardrobe_items")
    .select("id, image_path, name, category")
    .eq("user_id", viewerId)
    .in("id", itemIds);

  if (itemError) throw new Error(itemError.message);

  const orderedItems = itemIds
    .map((id) => (items ?? []).find((item) => item.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const garments = await Promise.all(
    orderedItems.map(async (item) => {
      const { data: signed } = await supabase.storage
        .from(WARDROBE_IMAGES_BUCKET)
        .createSignedUrl(item.image_path, 60 * 5);
      if (!signed?.signedUrl) return null;
      return inlineFromUrl(signed.signedUrl);
    }),
  );
  const garmentImages = garments.filter((image): image is InlineImage => Boolean(image));
  if (garmentImages.length === 0) {
    throw new Error("Could not load the pieces in this look.");
  }

  const [appearance, colorProfile, photos] = await Promise.all([
    getAppearanceProfileForUser(viewerId),
    getColorProfileForUser(viewerId).catch(() => null),
    supabase
      .from("user_photos")
      .select("storage_path, photo_type")
      .eq("user_id", viewerId)
      .in("photo_type", ["full_body", "face"])
      .order("created_at", { ascending: false }),
  ]);

  const undertone =
    colorProfile?.effective.undertone ||
    appearance?.skin_undertone_preference ||
    "neutral";
  const height = appearance?.height_cm
    ? `${appearance.height_cm} cm tall`
    : "average height";
  const presentation = appearance?.gender_presentation
    ? styleLabel(GENDER_PRESENTATIONS, appearance.gender_presentation)
    : "unspecified presentation";
  const styleFit = await supabase
    .from("style_profiles")
    .select("fit_preferences")
    .eq("user_id", viewerId)
    .maybeSingle();
  const fitLabel =
    styleFit.data?.fit_preferences
      ?.map((value) => styleLabel(FIT_PREFERENCES, value))
      .slice(0, 2)
      .join(", ") || "balanced fit";

  let reference: InlineImage | null = null;
  const photoRows = photos.data ?? [];
  const referenceRow =
    photoRows.find((photo) => photo.photo_type === "full_body") ?? photoRows[0];
  if (referenceRow?.storage_path) {
    const { data: signed } = await supabase.storage
      .from(USER_PHOTOS_BUCKET)
      .createSignedUrl(referenceRow.storage_path, 60 * 5);
    if (signed?.signedUrl) {
      reference = await inlineFromUrl(signed.signedUrl);
    }
  }

  const garmentSlots = Math.max(1, maxPromptImages - (reference ? 1 : 0));
  const selectedGarments = garmentImages.slice(0, garmentSlots);
  const promptImages = reference
    ? [...selectedGarments, reference]
    : selectedGarments;

  const prompt = buildLookPreviewPrompt({
    undertone: String(undertone),
    structure:
      [height, appearance?.proportion_notes].filter(Boolean).join(", ") || height,
    presentation,
    fit: fitLabel,
    garmentCount: selectedGarments.length,
    hasReference: Boolean(reference) && promptImages.length > selectedGarments.length,
  });

  const image = await generateTryOnImage({
    prompt,
    images: promptImages,
  });

  const extension = extensionForMime(image.mimeType);
  const storagePath = `${viewerId}/looks/${combinationId}.${extension}`;
  const { data: existing } = await supabase.storage
    .from(WARDROBE_IMAGES_BUCKET)
    .list(`${viewerId}/looks`);
  const stale = (existing ?? [])
    .map((file) => file.name)
    .filter((name) => name.startsWith(lookPreviewPrefix(combinationId)))
    .map((name) => `${viewerId}/looks/${name}`);
  if (stale.length) {
    await supabase.storage.from(WARDROBE_IMAGES_BUCKET).remove(stale);
  }

  const bytes = Uint8Array.from(Buffer.from(image.data, "base64"));
  const { error: uploadError } = await supabase.storage
    .from(WARDROBE_IMAGES_BUCKET)
    .upload(storagePath, bytes, {
      contentType: image.mimeType,
      upsert: true,
    });
  if (uploadError) throw new Error(uploadError.message);

  const { data: signed, error: signError } = await supabase.storage
    .from(WARDROBE_IMAGES_BUCKET)
    .createSignedUrl(storagePath, 60 * 60);
  if (signError || !signed?.signedUrl) {
    throw new Error(signError?.message || "Could not open the try-on image.");
  }

  return { storagePath, previewUrl: signed.signedUrl };
}

export async function signLookPreviews(
  viewerId: string,
  combinationIds: string[],
) {
  const urls = new Map<string, string | null>();
  if (combinationIds.length === 0) return urls;

  const supabase = await createServerSupabaseClient();
  const { data: files } = await supabase.storage
    .from(WARDROBE_IMAGES_BUCKET)
    .list(`${viewerId}/looks`);

  await Promise.all(
    combinationIds.map(async (combinationId) => {
      const match = (files ?? []).find((file) =>
        file.name.startsWith(lookPreviewPrefix(combinationId)),
      );
      if (!match) {
        urls.set(combinationId, null);
        return;
      }
      const { data } = await supabase.storage
        .from(WARDROBE_IMAGES_BUCKET)
        .createSignedUrl(`${viewerId}/looks/${match.name}`, 60 * 60);
      urls.set(combinationId, data?.signedUrl ?? null);
    }),
  );

  return urls;
}
