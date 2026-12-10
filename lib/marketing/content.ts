export const FEATURES = [
  {
    title: "AI Personal Assistant",
    description:
      "Your stylist in chat on Home — ask what to wear, share a photo, stream answers, keep saved threads, and trigger real app actions through allowlisted tools.",
    href: "/ai-stylist",
    image: "/images/preview-outfit-ui.jpg",
    status: "live" as const,
  },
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
] as const;

export const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Ask your AI stylist",
    description:
      "Open Home and chat — what to wear, share a photo, or jump straight into a module with one message.",
  },
  {
    step: "02",
    title: "Upload a look",
    description:
      "Get a validated styling report — strengths, improvements, and scores that name real outfit dimensions.",
  },
  {
    step: "03",
    title: "Build from your closet",
    description:
      "Catalog pieces, try combinations on a mannequin matched to you, and plan the week.",
  },
  {
    step: "04",
    title: "Lock color & practice",
    description:
      "Undertone and palette improve every recommendation — then daily practice credits real actions.",
  },
] as const;

export const LANDING_PILLARS = [
  {
    title: "Chat-first styling",
    body: "Home opens into an AI assistant that knows your closet — ask freely, share photos, and get streaming answers that can act in the app.",
  },
  {
    title: "Actionable feedback",
    body: "Every score names a styling dimension — color, fit, occasion, footwear, balance — with concrete alternatives you can try today.",
  },
  {
    title: "One connected Style DNA",
    body: "Chat, analyzer, wardrobe, color, grooming, and practice share the same profile so advice stays coherent — never a pile of disconnected tools.",
  },
] as const;

export const LANDING_LIVE_NOW = [
  {
    title: "AI Assistant",
    body: "Full-width chat on Home — saved threads, image share, streaming answers, and real app actions.",
    href: "/ai-stylist",
  },
  {
    title: "Outfit Analyzer",
    body: "Validated AI reports plus side-by-side compare for two looks or uploads.",
    href: "/features#outfit-analyzer",
  },
  {
    title: "Wardrobe + try-on",
    body: "Pieces, combinations, mannequin try-on in your tone, and a week calendar.",
    href: "/features#wardrobe",
  },
  {
    title: "Color Analysis",
    body: "Undertone, palette, occasion ideas, and corrections you control.",
    href: "/features#color",
  },
  {
    title: "Grooming Studio",
    body: "Barber cards, simulation previews, and care routines — live today.",
    href: "/features#grooming",
  },
  {
    title: "Daily Practice",
    body: "One Home focus that ties challenges to real module actions.",
    href: "/features#habits",
  },
  {
    title: "Trend Discovery",
    body: "YouTube and Pinterest feeds with honest empty states when keys are missing.",
    href: "/features#trends",
  },
  {
    title: "Smart Shopping",
    body: "Amazon search with affiliate labels — other lanes stay unavailable until keyed.",
    href: "/features#shopping",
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
    body: "Need a reliable weekday look without scrolling endless feeds. Message the AI stylist, upload what you wore, get concrete fixes, and plan the week from pieces you already own.",
  },
  {
    title: "Closet rebuilders",
    body: "Tired of buying duplicates. Catalog what’s hanging, see gaps by occasion, try combinations before you spend, and shop the gaps when Amazon search is keyed.",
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
      "DAILOOM is an AI personal style companion with a chat-first Home assistant, outfit analyzer, digital wardrobe with try-on, color analysis, grooming studio, trend discovery, shopping, and daily practice — all sharing one private Style DNA.",
  },
  {
    question: "Is it free to start?",
    answer:
      "Yes. Create an account and open chat on Home immediately. Photos and optional appearance fields stay under your control.",
  },
  {
    question: "What can the AI chatbot do?",
    answer:
      "Ask styling questions, share outfit photos, get streaming answers, keep saved threads, search products when shopping is configured, and open modules through allowlisted tools — never invented catalogs.",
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
    question: "What’s live today?",
    answer:
      "AI Assistant, analyzer, wardrobe try-on, color, grooming, daily practice, Discover, Shopping, and Style DNA are live. Shopping and Discover stay honest when provider keys are missing.",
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
    "Allowlisted app actions wired to your Style DNA",
  ],
};

export const HOW_IT_WORKS_DETAIL = [
  {
    step: "01",
    title: "Ask your AI stylist",
    description:
      "Home opens into chat. Ask what to wear, share a photo, or request a module — streaming answers with real tools behind them.",
    outcome:
      "A conversation that can act: open analyzer, pull wardrobe pieces, or search products when sources are live.",
  },
  {
    step: "02",
    title: "Upload a look",
    description:
      "Get a validated styling report — strengths, improvements, and scores that name real outfit dimensions.",
    outcome:
      "Leave with a clear “wear this / change that” list, not a vague vibe check.",
  },
  {
    step: "03",
    title: "Save pieces, build & plan",
    description:
      "Catalog your closet, combine pieces, try looks on a mannequin matched to you, and schedule the week.",
    outcome:
      "Stop guessing from memory — see combinations before they leave the hanger.",
  },
  {
    step: "04",
    title: "Lock color, groom & practice",
    description:
      "Undertone and palette improve every recommendation; grooming and daily practice keep the loop going.",
    outcome:
      "Style becomes a habit: ask → refine → wear → repeat — with one Style DNA underneath.",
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
      "DAILOOM is a chat-first AI stylist — ask what to wear, analyze outfits, build a wardrobe with try-on, lock your colors, and practice daily on one Style DNA.",
  },
  features: {
    title: "Features",
    description:
      "Explore DAILOOM: AI personal assistant, outfit analyzer, wardrobe try-on, color analysis, grooming, daily practice, trends, shopping, and Style DNA.",
  },
  howItWorks: {
    title: "How it works",
    description:
      "See how DAILOOM takes you from a chat with your AI stylist to planned looks and grooming — ask, upload, wardrobe, then color and practice on one Style DNA.",
  },
  aiStylist: {
    title: "AI Stylist Chat",
    description:
      "Meet DAILOOM’s AI personal assistant — chat-first styling on Home with streaming answers, photo share, saved threads, and allowlisted app actions.",
  },
  about: {
    title: "About",
    description:
      "Learn why DAILOOM exists: chat-first styling, actionable advice, respectful scores, private photos, and finished product phases.",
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
      "Terms governing use of DAILOOM — the chat-first AI personal stylist for outfits, wardrobe, color, grooming, and shopping.",
  },
} as const;
