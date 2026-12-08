export type { HomeChecklistItem } from "@/lib/home/ladder";
export {
  buildLadderChecklist as buildHomeChecklist,
  getNextLadderStep,
  hasHomeFoundation,
} from "@/lib/home/ladder";

export const HOME_DONT_MISS = [
  {
    title: "Compare looks",
    body: "Side-by-side styling call on two outfits.",
    href: "/analyze/compare",
  },
  {
    title: "Plan days",
    body: "Put a saved look on the calendar.",
    href: "/wardrobe/calendar",
  },
  {
    title: "Try-on",
    body: "Dress a mannequin matched to your tone.",
    href: "/wardrobe/combinations",
  },
  {
    title: "Color ideas",
    body: "Occasion palettes for clothes you own.",
    href: "/color/explore",
  },
  {
    title: "Routines",
    body: "Care steps from your grooming plan.",
    href: "/grooming/routines",
  },
  {
    title: "Today’s challenge",
    body: "Enroll and complete a practice challenge.",
    href: "/habits/challenges",
  },
] as const;
