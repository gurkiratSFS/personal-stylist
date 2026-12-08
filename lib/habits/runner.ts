import { getAppUrl, getInternalRunnerToken } from "@/lib/env";
import { authorizeRunnerToken } from "@/lib/outfits/runner";

export { authorizeRunnerToken };

export async function triggerHabitsJob(jobId: string) {
  const token = getInternalRunnerToken();
  if (!token) {
    console.error("[habits-runner] INTERNAL_RUNNER_TOKEN is not configured.");
    return { ok: false as const, error: "missing_runner_token" };
  }

  const base = getAppUrl();
  const url = `${base.replace(/\/$/, "")}/api/ai/habits/run?job=${encodeURIComponent(jobId)}`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      console.error(
        `[habits-runner] job ${jobId} failed (${response.status}): ${text.slice(0, 200)}`,
      );
      return { ok: false as const, error: "runner_failed" };
    }

    return { ok: true as const };
  } catch (error) {
    console.error(
      `[habits-runner] job ${jobId} request error:`,
      error instanceof Error ? error.message : error,
    );
    return { ok: false as const, error: "runner_request_failed" };
  }
}
