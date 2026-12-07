import { connection } from "next/server";

import { ColorExplore } from "@/components/color/color-explore";
import { requireUser } from "@/lib/auth/session";
import { getColorProfileForUser } from "@/lib/color/service";

export const metadata = { title: "Explore color" };
export const instant = false;

export default async function ColorExplorePage() {
  await connection();
  const user = await requireUser();
  const profile = await getColorProfileForUser(user.id);
  const undertone = (
    profile?.effective.undertone === "warm" ||
    profile?.effective.undertone === "cool" ||
    profile?.effective.undertone === "neutral"
      ? profile.effective.undertone
      : "neutral"
  ) as "warm" | "cool" | "neutral";

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <p className="text-xs tracking-[0.18em] text-accent uppercase">Explore</p>
        <h1 className="font-display text-4xl tracking-tight">
          Occasion & garment ideas
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Deterministic palette and pairing suggestions based on undertone. No
          shopping links yet — styling ideas only.
        </p>
      </div>
      <ColorExplore defaultUndertone={undertone} />
    </div>
  );
}
