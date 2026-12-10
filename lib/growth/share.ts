import { randomBytes } from "crypto";

import type { ShareCardKind, ShareCardPayload } from "@/lib/growth/types";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";
import type { Json } from "@/lib/database.types";

function newToken() {
  return randomBytes(24).toString("hex");
}

export async function createShareCard(
  userId: string,
  kind: ShareCardKind,
  payload: ShareCardPayload,
  expiresInDays = 90,
) {
  const token = newToken();
  const expiresAt = new Date();
  expiresAt.setUTCDate(expiresAt.getUTCDate() + expiresInDays);

  const supabase = createServiceSupabaseClient();
  const { data, error } = await supabase
    .from("share_cards")
    .insert({
      user_id: userId,
      kind,
      payload: payload as unknown as Json,
      token,
      expires_at: expiresAt.toISOString(),
    })
    .select("id, token, kind, payload, expires_at, created_at")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Could not create share card.");
  }
  return data;
}

export async function getShareCardByToken(token: string) {
  const supabase = createServiceSupabaseClient();
  const { data, error } = await supabase
    .from("share_cards")
    .select("id, user_id, kind, payload, token, expires_at, created_at")
    .eq("token", token)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  if (data.expires_at && new Date(data.expires_at).getTime() < Date.now()) {
    return null;
  }
  return data;
}

export function sanitizeSharePayload(raw: unknown): ShareCardPayload {
  const obj = (raw ?? {}) as Partial<ShareCardPayload>;
  const stats = Array.isArray(obj.stats)
    ? obj.stats
        .slice(0, 6)
        .map((s) => ({
          label: String(s?.label ?? "").slice(0, 40),
          value: String(s?.value ?? "").slice(0, 40),
        }))
        .filter((s) => s.label && s.value)
    : [];
  return {
    title: String(obj.title ?? "Style growth").slice(0, 80),
    subtitle: String(obj.subtitle ?? "").slice(0, 160),
    stats,
    milestoneCode: obj.milestoneCode
      ? String(obj.milestoneCode).slice(0, 40)
      : undefined,
    periodKey: obj.periodKey ? String(obj.periodKey).slice(0, 7) : undefined,
  };
}

export function sharePath(token: string) {
  return `/share/g/${token}`;
}

export function shareOgPath(token: string) {
  return `/api/og/growth?token=${encodeURIComponent(token)}`;
}
