"use client";

import { DiscoverSubnav } from "@/components/discover/discover-subnav";

export function DiscoverShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <div className="shrink-0">
        <DiscoverSubnav />
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
