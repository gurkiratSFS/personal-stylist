import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { PracticeNudge } from "@/components/habits/practice-nudge";
import { AnalysisReport } from "@/components/outfits/analysis-report";
import { isVisionConfigured } from "@/lib/ai/vision/factory";
import { requireUser } from "@/lib/auth/session";
import {
  findWardrobeItemForOutfit,
  getAnalysisDetail,
} from "@/lib/outfits/service";

export const metadata = { title: "Outfit report" };
export const instant = false;

export default async function AnalysisDetailPage({
  params,
}: {
  params: Promise<{ analysisId: string }>;
}) {
  await connection();
  const user = await requireUser();
  const { analysisId } = await params;
  const detail = await getAnalysisDetail(user.id, analysisId);
  if (!detail || !detail.outfit) notFound();
  const wardrobeItemId = await findWardrobeItemForOutfit(
    user.id,
    detail.outfit.id,
  );

  const improvement =
    Array.isArray(detail.analysis.improvements) &&
    detail.analysis.improvements[0]
      ? String(detail.analysis.improvements[0])
      : "Try one improvement from this report as today’s practice.";

  return (
    <div className="space-y-6">
      <Link
        href="/analyze/history"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" aria-hidden />
        Analysis history
      </Link>
      <PracticeNudge
        title="Turn this into today’s practice"
        body={improvement.slice(0, 160)}
        href="/habits"
        ctaLabel="Open today’s focus"
      />
      <AnalysisReport
        analysis={detail.analysis}
        outfit={detail.outfit}
        recommendations={detail.recommendations}
        followUps={detail.followUps}
        signedUrl={detail.signedUrl}
        saved={Boolean(detail.savedLook)}
        visionReady={isVisionConfigured()}
        wardrobeItemId={wardrobeItemId}
      />
    </div>
  );
}
