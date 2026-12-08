"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { PRIMARY_NAV_ITEMS, UPCOMING_NAV_ITEMS } from "@/lib/navigation";
import { cn } from "@/lib/utils";

function isActivePath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SidebarNav({
  orientation = "vertical",
  collapsed = false,
}: {
  orientation?: "vertical" | "horizontal";
  collapsed?: boolean;
}) {
  const pathname = usePathname();
  const horizontal = orientation === "horizontal";

  return (
    <nav
      className={cn(
        horizontal
          ? "flex flex-row gap-1 px-1"
          : "flex flex-col gap-1 p-3",
      )}
      aria-label="Application"
    >
      {PRIMARY_NAV_ITEMS.map((item) => {
        const active = isActivePath(pathname, item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            title={item.label}
            aria-label={item.label}
            className={cn(
              "flex items-center rounded-xl text-sm transition-colors",
              horizontal
                ? "shrink-0 gap-2 px-3 py-2 whitespace-nowrap"
                : collapsed
                  ? "justify-center px-2 py-2.5"
                  : "justify-between gap-2 px-3 py-2.5",
              active
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-mist hover:text-foreground",
            )}
          >
            <span
              className={cn(
                "flex items-center gap-2.5",
                collapsed && !horizontal && "gap-0",
              )}
            >
              <Icon className="size-4 shrink-0" aria-hidden />
              {horizontal || !collapsed ? <span>{item.label}</span> : null}
            </span>
          </Link>
        );
      })}

      {!horizontal ? (
        <div className={cn("mt-3 pt-3", !collapsed && "border-t border-border")}>
          {!collapsed ? (
            <p className="mb-2 px-3 text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
              Coming next
            </p>
          ) : null}
          <ul className="flex flex-col gap-1">
            {UPCOMING_NAV_ITEMS.map((item) => {
              const active = isActivePath(pathname, item.href);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    title={`${item.label} · Phase ${item.phase}`}
                    aria-label={`${item.label}, coming in phase ${item.phase}`}
                    className={cn(
                      "flex items-center rounded-xl text-sm transition-colors",
                      collapsed
                        ? "justify-center px-2 py-2"
                        : "justify-between gap-2 px-3 py-2",
                      active
                        ? "bg-mist text-foreground"
                        : "text-muted-foreground hover:bg-mist/70 hover:text-foreground",
                    )}
                  >
                    <span
                      className={cn(
                        "flex items-center gap-2.5",
                        collapsed && "gap-0",
                      )}
                    >
                      <Icon className="size-4 shrink-0 opacity-70" aria-hidden />
                      {!collapsed ? <span>{item.label}</span> : null}
                    </span>
                    {!collapsed ? (
                      <span className="text-[10px] tracking-wide text-muted-foreground uppercase">
                        P{item.phase}
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </nav>
  );
}
