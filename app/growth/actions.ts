"use server";

import { revalidatePath } from "next/cache";

import type { HabitsActionState } from "@/app/habits/actions";
import { requireUser } from "@/lib/auth/session";
import {
  listPendingCelebrations,
  markCelebrationsSeen,
} from "@/lib/growth/celebrations";
import { submitFeaturedStoryRequest } from "@/lib/growth/featuring";
import { markMonthlyRecapViewed } from "@/lib/growth/monthly-wrap";
import { createShareCard, sharePath } from "@/lib/growth/share";
import type { ShareCardKind, ShareCardPayload } from "@/lib/growth/types";
import { setGrowthFeatureOptIn } from "@/lib/habits/service";
import { getProfileForUser } from "@/lib/profile/service";

export type GrowthActionState = HabitsActionState & {
  shareUrl?: string | null;
};

function revalidateGrowth() {
  revalidatePath("/habits/growth");
  revalidatePath("/habits/progress");
  revalidatePath("/habits");
  revalidatePath("/home");
}

export async function listPendingCelebrationsAction() {
  const user = await requireUser();
  return listPendingCelebrations(user.id);
}

export async function markCelebrationsSeenAction(codes: string[]) {
  const user = await requireUser();
  await markCelebrationsSeen(user.id, codes);
  return { ok: true as const };
}

export async function setGrowthFeatureOptInAction(
  _prev: HabitsActionState,
  formData: FormData,
): Promise<HabitsActionState> {
  const user = await requireUser();
  const raw = String(formData.get("growth_feature_opt_in") ?? "").toLowerCase();
  const optIn = raw === "on" || raw === "true" || raw === "1";
  try {
    await setGrowthFeatureOptIn(user.id, optIn);
    revalidateGrowth();
    return {
      error: null,
      message: optIn
        ? "You can opt stories into public featuring (pending review)."
        : "Public featuring is off. Existing featured stories were deactivated.",
    };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Could not update preference.",
      message: null,
    };
  }
}

export async function createShareCardAction(
  kind: ShareCardKind,
  payload: ShareCardPayload,
): Promise<GrowthActionState> {
  const user = await requireUser();
  try {
    const card = await createShareCard(user.id, kind, payload);
    revalidateGrowth();
    return {
      error: null,
      message: "Share card ready.",
      shareUrl: sharePath(card.token),
    };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Could not create share card.",
      message: null,
    };
  }
}

export async function submitFeatureRequestAction(
  _prev: HabitsActionState,
  formData: FormData,
): Promise<HabitsActionState> {
  const user = await requireUser();
  const blurb = String(formData.get("blurb") ?? "").trim();
  const shareCardId = String(formData.get("share_card_id") ?? "").trim() || undefined;
  if (blurb.length < 12) {
    return { error: "Write a short practice-focused blurb (12+ characters).", message: null };
  }
  try {
    const profile = await getProfileForUser(user.id);
    const displayName =
      profile?.display_name?.trim() ||
      user.email?.split("@")[0] ||
      "Member";
    await submitFeaturedStoryRequest(user.id, {
      displayName,
      blurb,
      stats: {
        source: "user_share",
      },
      shareCardId,
    });
    revalidateGrowth();
    return {
      error: null,
      message: "Submitted for review. It won’t appear publicly until approved.",
    };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Could not submit story.",
      message: null,
    };
  }
}

export async function markWrapViewedAction(periodKey: string) {
  const user = await requireUser();
  await markMonthlyRecapViewed(user.id, periodKey);
  revalidatePath(`/habits/growth/wraps/${periodKey}`);
  revalidatePath("/habits/growth");
}
