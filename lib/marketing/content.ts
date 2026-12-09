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
      "Find products that match your style and budget from Amazon, with clear affiliate labels and Flipkart/Myntra lanes ready.",
    href: "/features#shopping",
    image: "/images/lifestyle-mood.jpg",
    status: "live" as const,
  },
  {
    title: "AI Personal Assistant",
    description:
      "Ask questions and take actions — analyze an outfit, update preferences, search products, or open the right module.",
    href: "/features#assistant",
    image: "/images/preview-outfit-ui.jpg",
    status: "live" as const,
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
    title: "Honest sources",
    body: "Discover and Shopping only show sourced trends and products. The Assistant uses allowlisted tools — never invented catalogs.",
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
  {
    title: "Smart Shopping",
    body: "Amazon search with affiliate labels, wishlists, and opt-in email picks — Flipkart/Myntra unavailable until keyed.",
    href: "/signup",
  },
  {
    title: "AI Assistant",
    body: "Full-width chat on Home — saved threads, image share, streaming answers, and real app actions through allowlisted tools.",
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
export const COMING_FEATURES = FEATURES.filter(
  (f) => (f.status as "live" | "coming") === "coming",
);

export const AUDIENCES = [
  {
    title: "Busy professionals",
    body: "Need a reliable weekday look without scrolling endless feeds. Upload what you wore, get concrete fixes, and plan the week from pieces you already own.",
  },
  {
    title: "Closet rebuilders",
    body: "Tired of buying duplicates. Catalog what’s hanging, see gaps by occasion, and try combinations before you spend.",
  },
  {
    title: "Color-curious dressers",
    body: "Want undertone and palette guidance that sticks across outfits and shopping later — with corrections you control when AI is wrong.",
  },
  {
    title: "Grooming-first style seekers",
    body: "Hair and beard matter as much as the shirt. Get barber-ready cards and care routines tied to the same Style DNA as your wardrobe.",
  },
] as const;

export const MARKETING_FAQS = [
  {
    question: "What is DAILOOM?",
    answer:
      "DAILOOM is an AI personal style companion for outfits, digital wardrobe with try-on, color analysis, grooming studio, trend discovery, and a daily practice pulse — all sharing one private Style DNA.",
  },
  {
    question: "Is it free to start?",
    answer:
      "Yes. Create an account, complete the essentials that matter to you, and use the live modules. Photos and optional appearance fields stay under your control.",
  },
  {
    question: "How do outfit scores work?",
    answer:
      "Scores describe styling dimensions such as color, fit, occasion, footwear, and balance — with next steps you can try. They never rate attractiveness, personality, or medical claims.",
  },
  {
    question: "Are my photos private?",
    answer:
      "Uploads live in a private bucket with signed URLs. We ask for consent before AI processing, and deleting an item removes the associated file.",
  },
  {
    question: "What’s live vs coming next?",
    answer:
      "Analyzer, wardrobe try-on, color, grooming, daily practice, Discover, Shopping, Style DNA, and the AI Assistant are live. Shopping and Discover stay honest when provider keys are missing — no fake catalogs.",
  },
  {
    question: "Do I need a full wardrobe to begin?",
    answer:
      "No. Start with one outfit upload or a face photo for color. Add pieces over time; recommendations improve as your closet and DNA fill in.",
  },
] as const;

export const FEATURE_BENEFITS: Record<string, readonly string[]> = {
  "AI Outfit Analyzer": [
    "Structured report you can act on the same day",
    "Side-by-side compare when two looks compete",
    "Scores that name outfit dimensions — not self-worth",
  ],
  "Digital Wardrobe": [
    "Catalog real pieces instead of wishlist fantasy",
    "Mannequin try-on matched to your tone and proportions",
    "Calendar planning so good looks actually get worn",
  ],
  "Color Analysis": [
    "Undertone estimate from a face photo you choose",
    "Wearable palette tied into outfit and wardrobe advice",
    "Correct the AI when you already know your season",
  ],
  "Grooming Studio": [
    "Barber-ready suggestion cards you can take to a chair",
    "Labeled simulation previews — styling, not medical advice",
    "Simple care routines that stick to daily practice",
  ],
  "Daily Practice": [
    "One Home focus instead of a chore checklist app",
    "Challenges credit real wardrobe, color, and grooming actions",
    "Opt-in rhythm that builds consistency without shame",
  ],
  "Personal Style Profile": [
    "Preferences, budget, climate, and goals in one DNA",
    "Sensitive appearance fields stay optional",
    "Shared context so every module feels personal",
  ],
  "Trend Discovery": [
    "YouTube and Pinterest sources — never invented filler",
    "Freshness and saves when keys are configured",
    "Honest empty states when a provider is offline",
  ],
  "Smart Shopping": [
    "Amazon search with clear affiliate labels",
    "Wishlists and opt-in email recommendations",
    "Flipkart/Myntra lanes stay unavailable until keyed",
  ],
  "AI Personal Assistant": [
    "Full-width chat on Home with saved threads",
    "Share images and stream tool-backed answers",
    "Allowlisted app actions — never raw SQL",
  ],
};

export const HOW_IT_WORKS_DETAIL = [
  {
    step: "01",
    title: "Upload a look",
    description:
      "Get a validated styling report — strengths, improvements, and scores that name real outfit dimensions.",
    outcome:
      "Leave with a clear “wear this / change that” list, not a vague vibe check.",
  },
  {
    step: "02",
    title: "Save pieces, build & plan",
    description:
      "Catalog your closet, combine pieces, try looks on a mannequin matched to you, and schedule the week.",
    outcome:
      "Stop guessing from memory — see combinations before they leave the hanger.",
  },
  {
    step: "03",
    title: "Lock your colors",
    description:
      "A face photo unlocks undertone and a wearable palette that improves outfit and wardrobe advice.",
    outcome:
      "Palette corrections stick, so later recommendations stay coherent.",
  },
  {
    step: "04",
    title: "Grooming + daily practice",
    description:
      "Barber-ready suggestions and care routines, then one Home focus that credits real wardrobe, color, and grooming actions.",
    outcome:
      "Style becomes a habit loop: analyze → wear → refine → repeat.",
  },
] as const;

export const ABOUT_PRINCIPLES = [
  {
    title: "Actionable over aesthetic noise",
    body: "Every screen should answer what to do next — fix a look, file a piece, lock a color, or practice one habit.",
  },
  {
    title: "Respect over ranking people",
    body: "Feedback targets the outfit and grooming choices. We refuse attractiveness scores and personality diagnoses.",
  },
  {
    title: "Honesty over fake inventory",
    body: "Trends and products come from live sources. Missing keys show empty states — never invented inventory.",
  },
  {
    title: "Privacy by default",
    body: "Photos stay private, consent precedes AI, and deletion removes files — appearance fields remain optional.",
  },
] as const;

export const PAGE_SEO = {
  home: {
    title: "AI Personal Stylist",
    description:
      "DAILOOM helps you analyze outfits, build a digital wardrobe with try-on, lock your colors, and practice style daily — one private Style DNA across live modules.",
  },
  features: {
    title: "Features",
    description:
      "Explore DAILOOM live modules: AI outfit analyzer, wardrobe try-on, color analysis, grooming studio, daily practice, trend discovery, shopping, Style DNA, and the AI Assistant.",
  },
  howItWorks: {
    title: "How it works",
    description:
      "See how DAILOOM takes you from a first photo to planned looks and grooming — upload, wardrobe, color, then daily practice on one Style DNA.",
  },
  about: {
    title: "About",
    description:
      "Learn why DAILOOM exists: actionable style advice, respectful scores, private photos, and finished product phases instead of half-built placeholders.",
  },
  contact: {
    title: "Contact",
    description:
      "Contact the DAILOOM team for product feedback, privacy requests, press, or partnership inquiries.",
  },
  privacy: {
    title: "Privacy Policy",
    description:
      "How DAILOOM handles account data, photos, consent, and deletion as the AI personal stylist product grows.",
  },
  terms: {
    title: "Terms of Service",
    description:
      "Terms governing use of DAILOOM — the AI personal style companion for outfits, wardrobe, color, and grooming.",
  },
} as const;
