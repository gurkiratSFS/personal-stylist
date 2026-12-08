import { getCronSecret } from "@/lib/env";

/** Shared Bearer / ?secret= gate for Vercel cron routes. */
export function authorizeCronRequest(
  request: Request,
  source: Record<string, string | undefined> = process.env,
) {
  const expected = getCronSecret(source);
  if (!expected) return false;
  const header = request.headers.get("authorization");
  if (header === `Bearer ${expected}`) return true;
  const url = new URL(request.url);
  return url.searchParams.get("secret") === expected;
}
