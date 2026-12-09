import type { LucideIcon } from "lucide-react";
import {
  Home,
  ScanSearch,
  Shirt,
  Palette,
  Compass,
  Scissors,
  ShoppingBag,
  MessageSquare,
  UserRound,
  Target,
} from "lucide-react";

export const MARKETING_LINKS = [
  { href: "/ai-stylist", label: "AI Stylist" },
  { href: "/features", label: "Features" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

export type NavItem = {
  href: string;
  label: string;
  available: boolean;
  icon: LucideIcon;
};

export type UpcomingNavItem = NavItem & {
  phase: number;
};

export const PRIMARY_NAV_ITEMS: readonly NavItem[] = [
  { href: "/home", label: "Home", available: true, icon: Home },
  { href: "/analyze", label: "Analyze", available: true, icon: ScanSearch },
  { href: "/wardrobe", label: "Wardrobe", available: true, icon: Shirt },
  { href: "/color", label: "Color", available: true, icon: Palette },
  { href: "/grooming", label: "Grooming", available: true, icon: Scissors },
  { href: "/habits", label: "Habits", available: true, icon: Target },
  { href: "/discover", label: "Discover", available: true, icon: Compass },
  { href: "/shopping", label: "Shopping", available: true, icon: ShoppingBag },
  { href: "/assistant", label: "Assistant", available: true, icon: MessageSquare },
  { href: "/profile", label: "Profile", available: true, icon: UserRound },
];

/** Roadmap modules parked under Coming next until their phase ships. */
export const UPCOMING_NAV_ITEMS: readonly UpcomingNavItem[] = [];

export const APP_NAV_ITEMS: readonly NavItem[] = [
  ...PRIMARY_NAV_ITEMS,
  ...UPCOMING_NAV_ITEMS,
];

/** @deprecated Prefer APP_NAV_ITEMS. Kept for existing tests during migration. */
export const NAV_ITEMS = APP_NAV_ITEMS;

export function moduleStatus(href: string) {
  const item = APP_NAV_ITEMS.find((entry) => entry.href === href);
  if (!item) return "unknown" as const;
  return item.available ? ("open" as const) : ("pending" as const);
}
