import { connection } from "next/server";

import { ColorAnalyzeForm } from "@/components/color/color-analyze-form";
import { requireUser } from "@/lib/auth/session";
import { isVisionConfigured } from "@/lib/ai/vision/factory";
import { listFacePhotosForColor } from "@/lib/color/service";

export const metadata = { title: "Analyze color" };
export const instant = false;

export default async function ColorAnalyzePage() {
  await connection();
  const user = await requireUser();
  const photos = await listFacePhotosForColor(user.id);

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <p className="text-xs tracking-[0.18em] text-accent uppercase">Analyze</p>
        <h1 className="font-display text-4xl tracking-tight">
          Estimate your colors
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Pick an existing vault face photo or upload a new one. We’ll estimate
          warm, cool, or neutral undertone plus a clothing palette you can
          correct later.
        </p>
      </div>
      <ColorAnalyzeForm photos={photos} visionReady={isVisionConfigured()} />
    </div>
  );
}
