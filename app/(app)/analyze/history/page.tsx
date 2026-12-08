import { connection } from "next/server";

import { AnalysisHistoryGrid } from "@/components/outfits/analysis-history-grid";
import { OutfitEmptyState } from "@/components/outfits/empty-state";
import { requireUser } from "@/lib/auth/session";
import { listRecentAnalyses } from "@/lib/outfits/service";

export const metadata = { title: "Analysis history" };
export const instant = false;

export default async function AnalyzeHistoryPage() {
  await connection();
  const user = await requireUser();
  const analyses = await listRecentAnalyses(user.id, 40);

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <p className="text-xs tracking-[0.18em] text-accent uppercase">Past reports</p>
        <h1 className="font-display text-4xl tracking-tight">Outfits you already analyzed</h1>
      </div>

      {analyses.length === 0 ? (
        <OutfitEmptyState
          title="No history yet"
          body="Your validated reports will collect here after the first analysis."
          ctaHref="/analyze?new=1"
          ctaLabel="Analyze an outfit"
        />
      ) : (
        <AnalysisHistoryGrid
          items={analyses.map((item) => ({
            id: item.id,
            outfitId: item.outfit_id,
            title: item.outfits?.title || "Outfit report",
            signedUrl: item.signedUrl,
            score: Number(item.overall_score),
            confidence: item.confidence,
          }))}
        />
      )}
    </div>
  );
}
