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
        <p className="text-xs tracking-[0.18em] text-accent uppercase">Color ideas</p>
        <h1 className="font-display text-4xl tracking-tight">
          What to wear with what
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Pick a coloring, then see which colors belong together for an occasion
          or next to a piece you already own.
        </p>
      </div>
      <ColorExplore defaultUndertone={undertone} />
    </div>
  );
}
