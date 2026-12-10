import { ImageResponse } from "next/og";

import { PRODUCT_NAME } from "@/lib/brand";
import { getShareCardByToken, sanitizeSharePayload } from "@/lib/growth/share";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token")?.trim() ?? "";
  if (!token) {
    return new Response("Missing token", { status: 400 });
  }

  const card = await getShareCardByToken(token);
  if (!card) {
    return new Response("Not found", { status: 404 });
  }
  const payload = sanitizeSharePayload(card.payload);

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(165deg, #f4f7f4 0%, #e8efe9 45%, #f7f3ea 100%)",
          padding: "64px",
          fontFamily: "Georgia, serif",
          color: "#14201a",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div
            style={{
              fontSize: 22,
              letterSpacing: 6,
              textTransform: "uppercase",
              color: "#2f6b57",
            }}
          >
            {PRODUCT_NAME}
          </div>
          <div style={{ fontSize: 64, lineHeight: 1.05, maxWidth: 900 }}>
            {payload.title}
          </div>
          {payload.subtitle ? (
            <div style={{ fontSize: 28, color: "#4a5a52", maxWidth: 860 }}>
              {payload.subtitle}
            </div>
          ) : null}
        </div>
        <div style={{ display: "flex", gap: 24 }}>
          {payload.stats.slice(0, 4).map((stat) => (
            <div
              key={stat.label}
              style={{
                display: "flex",
                flexDirection: "column",
                padding: "18px 22px",
                borderRadius: 18,
                background: "rgba(255,255,255,0.72)",
                border: "1px solid rgba(20,32,26,0.12)",
                minWidth: 140,
              }}
            >
              <div
                style={{
                  fontSize: 16,
                  letterSpacing: 2,
                  textTransform: "uppercase",
                  color: "#6b7a72",
                }}
              >
                {stat.label}
              </div>
              <div style={{ fontSize: 36, marginTop: 6 }}>{stat.value}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
