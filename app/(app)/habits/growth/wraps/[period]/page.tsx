import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { markWrapViewedAction } from "@/app/growth/actions";
import { ShareCardButton } from "@/components/growth/share-card-button";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/session";
import { getMonthlyRecap } from "@/lib/growth/monthly-wrap";
import type { MonthlyRecapStats } from "@/lib/growth/monthly-wrap";
import { cn } from "@/lib/utils";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ period: string }>;
}) {
  const { period } = await params;
  return { title: `${period} wrap · Growth` };
}

export default async function MonthlyWrapPage({
  params,
}: {
  params: Promise<{ period: string }>;
}) {
  await connection();
  const { period } = await params;
  if (!/^\d{4}-\d{2}$/.test(period)) notFound();

  const user = await requireUser();
  const recap = await getMonthlyRecap(user.id, period);
  if (!recap) notFound();

  if (!recap.viewed_at) {
    await markWrapViewedAction(period);
  }

  const stats = (recap.stats ?? {}) as Partial<MonthlyRecapStats>;

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <p className="text-xs tracking-[0.18em] text-accent uppercase">
          Monthly wrap
        </p>
        <h1 className="font-display text-4xl tracking-tight">{period}</h1>
        <p className="max-w-2xl text-muted-foreground">
          A practice recap for an active month — generated only when you used
          the product.
        </p>
        <Link
          href="/habits/growth"
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          Back to growth
        </Link>
      </header>

      <section className="grid gap-3 sm:grid-cols-3">
        <Stat label="Looks reviewed" value={String(stats.analysisCount ?? 0)} />
        <Stat label="Pieces added" value={String(stats.wardrobeAdded ?? 0)} />
        <Stat label="Points earned" value={String(stats.pointsEarned ?? 0)} />
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl tracking-tight">Highlights</h2>
        <ul className="space-y-2 text-sm text-muted-foreground">
          {(recap.highlights ?? []).map((line) => (
            <li key={line} className="border-l-2 border-accent/40 pl-3">
              {line}
            </li>
          ))}
        </ul>
      </section>

      <ShareCardButton
        kind="monthly_wrap"
        label="Share this wrap"
        payload={{
          title: `${period} style wrap`,
          subtitle: (recap.highlights ?? [])[0] ?? "A month of practice on DAILOOM.",
          periodKey: period,
          stats: [
            { label: "Analyses", value: String(stats.analysisCount ?? 0) },
            { label: "Wardrobe", value: String(stats.wardrobeAdded ?? 0) },
            { label: "Points", value: String(stats.pointsEarned ?? 0) },
          ],
        }}
      />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1rem] border border-border px-4 py-3">
      <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
        {label}
      </p>
      <p className="mt-1 font-display text-2xl tracking-tight">{value}</p>
    </div>
  );
}
