import { PRIMARY_NAV_ITEMS, UPCOMING_NAV_ITEMS } from "@/lib/navigation";

/** Shipped module shortcuts for Home (excludes Home + Profile chrome). */
export const HOME_LIVE_SHORTCUTS = PRIMARY_NAV_ITEMS.filter(
  (item) => item.href !== "/home" && item.href !== "/profile",
).map((item) => ({
  title: item.label,
  href: item.href,
  available: true as const,
}));

/** Roadmap modules for Home Coming next strip. */
export const HOME_UPCOMING_SHORTCUTS = UPCOMING_NAV_ITEMS.map((item) => ({
  title: item.label,
  href: item.href,
  phase: item.phase,
  available: false as const,
}));
