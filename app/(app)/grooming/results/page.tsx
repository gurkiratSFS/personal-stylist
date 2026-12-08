import Link from "next/link";
import { connection } from "next/server";

import { GroomingSessionResults } from "@/components/grooming/session-results";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/session";
import { getLatestGroomingSession } from "@/lib/grooming/service";
import { cn } from "@/lib/utils";

export const metadata = { title: "Grooming results" };
export const instant = false;

export default async function GroomingResultsPage() {
  await connection();
  const user = await requireUser();
  const detail = await getLatestGroomingSession(user.id);

  if (!detail) {
    return (
      <div className="space-y-4">
        <h1 className="font-display text-3xl tracking-tight">No results yet</h1>
        <p className="text-muted-foreground">
          Run a grooming analysis to see suggestions and simulation previews.
        </p>
        <Link href="/grooming?new=1" className={cn(buttonVariants())}>
          Start grooming analysis
        </Link>
      </div>
    );
  }

  return <GroomingSessionResults detail={detail} />;
}
