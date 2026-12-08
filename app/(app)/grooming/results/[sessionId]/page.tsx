import { connection } from "next/server";
import { notFound } from "next/navigation";

import { GroomingSessionResults } from "@/components/grooming/session-results";
import { requireUser } from "@/lib/auth/session";
import { getGroomingSessionDetail } from "@/lib/grooming/service";

export const metadata = { title: "Grooming session" };
export const instant = false;

export default async function GroomingSessionPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  await connection();
  const user = await requireUser();
  const { sessionId } = await params;
  const detail = await getGroomingSessionDetail(user.id, sessionId);
  if (!detail) notFound();
  return <GroomingSessionResults detail={detail} />;
}
