import { NextResponse } from "next/server";

import { authorizeCronRequest } from "@/lib/cron/authorize";
import { refreshTrendsFromProviders } from "@/lib/trends/cron";

async function handle(request: Request) {
  if (!authorizeCronRequest(request)) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  try {
    const result = await refreshTrendsFromProviders();
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    console.error("[cron/trends-refresh]", error);
    return NextResponse.json(
      { ok: false, error: "refresh_failed" },
      { status: 500 },
    );
  }
}

export async function GET(request: Request) {
  return handle(request);
}

export async function POST(request: Request) {
  return handle(request);
}
