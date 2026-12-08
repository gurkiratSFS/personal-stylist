import { connection } from "next/server";
import { notFound } from "next/navigation";

import { GroomingJobPoller } from "@/components/grooming/grooming-job-poller";
import { requireUser } from "@/lib/auth/session";
import { getGroomingJobStatus } from "@/lib/grooming/service";

export const metadata = { title: "Grooming pending" };
export const instant = false;

export default async function GroomingPendingPage({
  params,
}: {
  params: Promise<{ jobId: string }>;
}) {
  await connection();
  const user = await requireUser();
  const { jobId } = await params;
  const job = await getGroomingJobStatus(user.id, jobId);
  if (!job) notFound();

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-xs tracking-[0.18em] text-accent uppercase">Pending</p>
        <h1 className="font-display text-3xl tracking-tight">
          Working on your grooming guidance
        </h1>
      </div>
      <GroomingJobPoller jobId={jobId} />
    </div>
  );
}
