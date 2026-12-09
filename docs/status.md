# Project status

Full system map for AI/engineers: [SYSTEM-OVERVIEW.md](SYSTEM-OVERVIEW.md)

| Phase | Name | Status |
| --- | --- | --- |
| 0 | Foundation | Done |
| 1 | Account and home | Done |
| 2 | Style profile | Done |
| 3 | Outfit analyzer | Done |
| 4 | Wardrobe | Done |
| 5 | Color analysis | Done |
| 6 | Grooming studio | Done |
| 7 | Habits | Done |
| 8 | Trends | Done |
| 9 | Shopping | Done |
| 10 | Assistant | Waiting |

## Product shell (current)

- Design system: [design-system.md](design-system.md)
- Marketing: landing, features, how it works, about, contact, privacy, terms
- Auth: split-screen login, signup, forgot password, update password (no site chrome)
- Soft style onboarding (`/onboarding`) with skip + home resume banner
- Primary chrome: Home, Analyze, Wardrobe, Color, Grooming, Habits, Discover, Shopping, Profile
- Coming next (stage pages until phase ships): Assistant (10)
- Home: attention inbox with one primary CTA; live module journeys; Fresh this week + Recommended strips; Coming next strip
- Profile hub: section nav (Account, Style DNA, Preferences, Appearance, Photos); completeness next-step link
- Module subnav: compact text tabs (Analyze / Wardrobe / Color / Grooming)
- Outfit Analyzer: upload, validated AI reports, save, compare, follow-up, unavailable state without key
- Digital Wardrobe: item uploads, AI categorize, manual + AI combinations, favorites, calendar
- Color analysis: vault/upload face photo → undertone + palette, corrections, occasion/garment explore
- Grooming studio: vault/upload face photo → hair/beard suggestions, barber card, routines, hero + on-demand simulation previews
- Habits: Home Daily Pulse; challenges/reminders/goals; cross-module soft CTAs + auto-credit; SMTP cron; opt-in landing board
- Discover: YouTube + Pinterest ingest, personalized feed, saves, cron refresh, honest per-provider empty states
- Shopping: Amazon PA-API search + image query, wishlists, affiliate labels, Flipkart/Myntra stubs, opt-in email recs

## Connection bridge (cross-module)

- Shared Home ladder (`lib/home/ladder.ts`): Analyze → wardrobe (≥5) → color → combo → plan; CTA and checklist cannot diverge
- Week-1 Home stays slim (Pulse + CTA + checklist) until first analysis and ≥1 wardrobe piece
- Analyze report: **Add this look to my wardrobe** copies outfit image → categorize (idempotent via `source_outfit_id` attribute)
- Color undertone + palette names inject into Analyze and wardrobe combo AI prompts
- Starter challenge `daily-outfit-intentional` auto-enrolls when user has no active challenges
- Mobile: hamburger drawer for primary nav + Coming next (no module rail)
- Discover: **Recreate with my closet** → `/wardrobe/combinations?fromTrend=`
- Marketing: full-bleed hero; Assistant only as Coming next

Phase 2 doc: [phases/02-style-profile.md](phases/02-style-profile.md)

Phase 3 doc: [phases/03-outfit-analyzer.md](phases/03-outfit-analyzer.md)

Phase 4 doc: [phases/04-wardrobe.md](phases/04-wardrobe.md)

Phase 5 doc: [phases/05-color-analysis.md](phases/05-color-analysis.md)

Phase 6 doc: [phases/06-grooming-studio.md](phases/06-grooming-studio.md)

Phase 7 doc: [phases/07-habits.md](phases/07-habits.md)

Phase 8 doc: [phases/08-trends.md](phases/08-trends.md)

Phase 9 doc: [phases/09-shopping.md](phases/09-shopping.md)

Phase catalog: [PLANS.md](../../PLANS.md)
