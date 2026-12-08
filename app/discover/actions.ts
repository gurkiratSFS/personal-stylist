"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth/session";
import {
  saveInspirationSchema,
  unsaveInspirationSchema,
} from "@/lib/trends/schemas";
import {
  saveInspiration,
  unsaveInspiration,
} from "@/lib/trends/service";

export type DiscoverActionState = {
  error: string | null;
  message: string | null;
};

function revalidateDiscover(trendId?: string) {
  revalidatePath("/discover");
  revalidatePath("/discover/saved");
  revalidatePath("/home");
  if (trendId) revalidatePath(`/discover/${trendId}`);
}

export async function saveInspirationAction(
  _prev: DiscoverActionState,
  formData: FormData,
): Promise<DiscoverActionState> {
  const user = await requireUser();
  const parsed = saveInspirationSchema.safeParse({
    trend_id: String(formData.get("trend_id") ?? ""),
    video_id: formData.get("video_id")
      ? String(formData.get("video_id"))
      : undefined,
    notes: formData.get("notes")
      ? String(formData.get("notes"))
      : undefined,
  });
  if (!parsed.success) {
    return { error: "Could not save that inspiration.", message: null };
  }

  try {
    await saveInspiration(user.id, parsed.data);
    revalidateDiscover(parsed.data.trend_id);
    return { error: null, message: "Saved to your inspiration." };
  } catch (error) {
    console.error("[discover/save]", error);
    return { error: "Save failed. Try again.", message: null };
  }
}

export async function unsaveInspirationAction(
  _prev: DiscoverActionState,
  formData: FormData,
): Promise<DiscoverActionState> {
  const user = await requireUser();
  const parsed = unsaveInspirationSchema.safeParse({
    trend_id: String(formData.get("trend_id") ?? ""),
  });
  if (!parsed.success) {
    return { error: "Could not remove that save.", message: null };
  }

  try {
    await unsaveInspiration(user.id, parsed.data.trend_id);
    revalidateDiscover(parsed.data.trend_id);
    return { error: null, message: "Removed from saved." };
  } catch (error) {
    console.error("[discover/unsave]", error);
    return { error: "Remove failed. Try again.", message: null };
  }
}
