export const FEATURES = [
  {
    title: "AI Outfit Analyzer",
    description:
      "Upload a look and receive structured feedback on color, fit, footwear, and accessories — with clear next steps and scores that describe styling, never attractiveness. Compare two looks when you want a sharper call.",
    href: "/features#outfit-analyzer",
    image: "/images/preview-outfit-ui.jpg",
    status: "live" as const,
  },
  {
    title: "Digital Wardrobe",
    description:
      "Catalog what you own, build outfits from real pieces, generate a try-on preview in your tone and proportions, and plan looks on a calendar.",
    href: "/features#wardrobe",
    image: "/images/preview-wardrobe-ui.jpg",
    status: "live" as const,
  },
  {
    title: "Color Analysis",
    description:
      "Estimate undertones from a face photo, build a clothing palette, explore occasion ideas, and correct AI suggestions when you know better.",
    href: "/features#color",
    image: "/images/lifestyle-mood.jpg",
    status: "live" as const,
  },
  {
    title: "Grooming Studio",
    description:
      "Hairstyle and beard guidance with barber-ready cards, labeled simulation previews, and simple care routines — styling only, never medical advice.",
    href: "/features#grooming",
    image: "/images/auth-login-visual.jpg",
    status: "live" as const,
  },
  {
    title: "Daily Practice",
    description:
      "A Home-first practice pulse tied to wardrobe, color, and grooming — challenges and reminders that credit real actions, not a separate chore app.",
    href: "/features#habits",
    image: "/images/lifestyle-mood.jpg",
    status: "live" as const,
  },
  {
    title: "Personal Style Profile",
    description:
      "Capture preferences, budget, climate, and goals so every recommendation stays personal. Sensitive appearance fields stay optional.",
    href: "/features#style-profile",
    image: "/images/auth-signup-visual.jpg",
    status: "live" as const,
  },
  {
    title: "Trend Discovery",
    description:
      "Browse current fashion and grooming trends from YouTube and Pinterest — never invented filler.",
    href: "/features#trends",
    image: "/images/hero-editorial.jpg",
    status: "live" as const,
  },
  {
    title: "Smart Shopping",
    description:
      "Find products that match your style and budget from real marketplaces, with clear affiliate labels.",
    href: "/features#shopping",
    image: "/images/lifestyle-mood.jpg",
    status: "coming" as const,
  },
  {
    title: "AI Personal Assistant",
    description:
      "Ask questions and take actions — analyze an outfit, update preferences, or open the right module.",
    href: "/features#assistant",
    image: "/images/preview-outfit-ui.jpg",
    status: "coming" as const,
  },
] as const;

export const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Upload a look",
    description:
      "Get a validated styling report — strengths, improvements, and scores that name real outfit dimensions.",
  },
  {
    step: "02",
    title: "Save pieces, build & plan",
    description:
      "Catalog your closet, combine pieces, try looks on a mannequin matched to you, and schedule the week.",
  },
  {
    step: "03",
    title: "Lock your colors",
    description:
      "A face photo unlocks undertone and a wearable palette that improves outfit and wardrobe advice.",
  },
  {
    step: "04",
    title: "Grooming + daily practice",
    description:
      "Barber-ready suggestions and care routines, then one Home focus that credits real wardrobe, color, and grooming actions.",
  },
] as const;

export const LANDING_PILLARS = [
  {
    title: "Actionable feedback",
    body: "Every score names a styling dimension — color, fit, occasion, footwear, balance — with concrete alternatives you can try today.",
  },
  {
    title: "One connected closet",
    body: "Analyze, wardrobe, color, grooming, and daily practice share Style DNA so advice stays coherent across looks, pieces, and plans.",
  },
  {
    title: "Honest roadmap",
    body: "Shopping and chat stay labeled Coming next until live sources and keys exist. Discover only shows sourced trends.",
  },
] as const;

export const LANDING_LIVE_NOW = [
  {
    title: "Outfit Analyzer",
    body: "Validated AI reports plus side-by-side compare for two looks or uploads.",
    href: "/signup",
  },
  {
    title: "Wardrobe + try-on",
    body: "Pieces, combinations, mannequin try-on in your tone, and a week calendar.",
    href: "/signup",
  },
  {
    title: "Color Analysis",
    body: "Undertone, palette, occasion ideas, and corrections you control.",
    href: "/signup",
  },
  {
    title: "Grooming Studio",
    body: "Barber cards, simulation previews, and care routines — live today.",
    href: "/signup",
  },
  {
    title: "Daily Practice",
    body: "One Home focus that ties challenges to real module actions — opt-in rhythm, not busywork.",
    href: "/signup",
  },
  {
    title: "Trend Discovery",
    body: "YouTube and Pinterest feeds with freshness, saves, and honest empty states when keys are missing.",
    href: "/signup",
  },
] as const;

export const PRACTICE_BOARD_EXAMPLES = [
  { displayName: "Ava", level: 4, points: 220, currentStreak: 5, initials: "AV" },
  { displayName: "Jordan", level: 3, points: 140, currentStreak: 3, initials: "JO" },
  { displayName: "Sam", level: 2, points: 80, currentStreak: 2, initials: "SA" },
] as const;

export const LANDING_PROMISES = [
  {
    title: "Private by default",
    body: "Photos live in a private bucket with signed URLs, consent before AI, and deletion that removes the file.",
  },
  {
    title: "Styling scores, not worth scores",
    body: "Feedback describes the outfit — never attractiveness, personality claims, or medical diagnosis.",
  },
  {
    title: "You stay in control",
    body: "Correct wardrobe tags, override color undertone, edit DNA notes, and skip any optional appearance field.",
  },
] as const;

export const LIVE_FEATURES = FEATURES.filter((f) => f.status === "live");
export const COMING_FEATURES = FEATURES.filter((f) => f.status === "coming");
