import { milestoneDef } from "@/lib/growth/milestones";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";
import type { Json } from "@/lib/database.types";

export type PendingCelebration = {
  code: string;
  title: string;
  celebration: string;
  earnedAt: string;
};

export async function listPendingCelebrations(
  userId: string,
): Promise<PendingCelebration[]> {
  const supabase = createServiceSupabaseClient();
  const since = new Date();
  since.setUTCDate(since.getUTCDate() - 14);

  const { data, error } = await supabase
    .from("user_milestones")
    .select("code, earned_at, meta")
    .eq("user_id", userId)
    .gte("earned_at", since.toISOString())
    .order("earned_at", { ascending: false })
    .limit(10);

  if (error) throw new Error(error.message);

  const pending: PendingCelebration[] = [];
  for (const row of data ?? []) {
    const meta = (row.meta ?? {}) as { celebrated?: boolean };
    if (meta.celebrated) continue;
    const def = milestoneDef(row.code);
    pending.push({
      code: row.code,
      title: def?.title ?? row.code,
      celebration: def?.celebration ?? "Milestone unlocked.",
      earnedAt: row.earned_at,
    });
  }
  return pending;
}

export async function markCelebrationsSeen(
  userId: string,
  codes: string[],
): Promise<void> {
  if (codes.length === 0) return;
  const supabase = createServiceSupabaseClient();
  const { data } = await supabase
    .from("user_milestones")
    .select("id, code, meta")
    .eq("user_id", userId)
    .in("code", codes);

  for (const row of data ?? []) {
    const meta = {
      ...((row.meta ?? {}) as Record<string, unknown>),
      celebrated: true,
      celebrated_at: new Date().toISOString(),
    };
    await supabase
      .from("user_milestones")
      .update({ meta: meta as Json })
      .eq("id", row.id);
  }
}
