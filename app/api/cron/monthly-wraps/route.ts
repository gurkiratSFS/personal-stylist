import { NextResponse } from "next/server";

import { authorizeCronRequest } from "@/lib/cron/authorize";
import { runMonthlyWrapsCron } from "@/lib/growth/monthly-wrap";

async function handle(request: Request) {
  if (!authorizeCronRequest(request)) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  try {
    const url = new URL(request.url);
    const periodKey = url.searchParams.get("period") ?? undefined;
    const result = await runMonthlyWrapsCron({ periodKey });
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    console.error("[cron/monthly-wraps]", error);
    return NextResponse.json(
      { ok: false, error: "wrap_failed" },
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
