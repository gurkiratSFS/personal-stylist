"use client";

import { usePathname } from "next/navigation";

import { DiscoverSubnav } from "@/components/discover/discover-subnav";
import { cn } from "@/lib/utils";

export function DiscoverShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isDetail =
    pathname.startsWith("/discover/") &&
    pathname !== "/discover/saved" &&
    pathname !== "/discover";

  return (
    <div
      className={cn(
        "mx-auto flex max-w-6xl flex-col gap-6",
        isDetail &&
          "lg:h-[calc(100svh-3rem)] lg:min-h-0 lg:overflow-hidden",
      )}
    >
      <div className="shrink-0">
        <DiscoverSubnav />
      </div>
      <div
        className={cn(
          isDetail && "flex min-h-0 flex-1 flex-col overflow-hidden",
        )}
      >
        {children}
      </div>
    </div>
  );
}
