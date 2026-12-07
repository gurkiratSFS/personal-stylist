import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";

import { ColorJobPoller } from "@/components/color/color-job-poller";
import { requireUser } from "@/lib/auth/session";
import { getColorJobStatus } from "@/lib/color/service";

export const metadata = { title: "Analyzing color" };
export const instant = false;

export default async function ColorPendingPage({
  params,
}: {
  params: Promise<{ jobId: string }>;
}) {
  await connection();
  const user = await requireUser();
  const { jobId } = await params;

  let status;
  try {
    status = await getColorJobStatus(user.id, jobId);
  } catch {
    notFound();
  }

  if (status.jobType !== "color_analysis") {
    notFound();
  }

  if (status.status === "succeeded") {
    redirect("/color/results");
  }

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <p className="text-xs tracking-[0.18em] text-accent uppercase">
          In progress
        </p>
        <h1 className="font-display text-4xl tracking-tight">
          Reading your colors
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Analysis keeps running in the background. Feel free to leave — we’ll
          save the profile when it’s ready.
        </p>
      </div>
      <ColorJobPoller jobId={jobId} />
    </div>
  );
}
