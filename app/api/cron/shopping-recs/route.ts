import { NextResponse } from "next/server";

import { authorizeCronRequest } from "@/lib/cron/authorize";
import { runShoppingRecommendationsCron } from "@/lib/shopping/cron";

async function handle(request: Request) {
  if (!authorizeCronRequest(request)) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  try {
    const result = await runShoppingRecommendationsCron();
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    console.error("[cron/shopping-recs]", error);
    return NextResponse.json(
      { ok: false, error: "shopping_recs_failed" },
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
