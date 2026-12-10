# DAILOOM SaaS SEO + Marketing Content Design

**Date:** 2026-12-09  
**Status:** Approved (user: Approach 1 / Option B+C / current APP_URL)

## Goal

Ship production SEO foundations (sitemap, robots, metadata, JSON-LD) and expand marketing pages with SEO-led + conversion-led content.

## Canonical site

- Base URL: `https://personalstylist-beep.vercel.app` from `APP_URL` (fallback to that value).

## Technical SEO

1. `app/sitemap.ts` — marketing routes only: `/`, `/ai-stylist`, `/features`, `/how-it-works`, `/about`, `/contact`, `/privacy`, `/terms`, `/login`, `/signup`.
2. `app/robots.ts` — allow public marketing; disallow authenticated app areas (`/home`, `/analyze`, `/wardrobe`, `/color`, `/grooming`, `/habits`, `/discover`, `/profile`, `/assistant`, `/shopping`, `/onboarding`, and related); sitemap URL included.
3. Root `metadata` — `metadataBase`, richer description, Open Graph, Twitter card, default OG image (`/images/hero-editorial.jpg`).
4. Per marketing page — unique title + description via shared SEO helpers.
5. App / auth / onboarding layouts — `robots: { index: false, follow: false }` (auth login/signup remain in sitemap as entry points but pages themselves can stay indexable for acquisition; **decision:** login/signup are indexable; private app + onboarding + password reset are noindex).
6. JSON-LD — Organization + SoftwareApplication on landing; FAQPage where FAQ sections render.

## Marketing content

Centralize copy in `lib/marketing/content.ts` (+ SEO strings in `lib/seo/`):

- **Audiences (“Who it’s for”)** — professionals, students, wardrobe rebuilders, grooming-curious.
- **FAQ** — product, privacy/photos, pricing/free start, what’s live vs coming.
- **Feature depth** — extra benefit bullets per live module.
- **About** — mission, principles, shipping philosophy.
- **How it works** — deeper step detail + outcome CTA.
- **Contact** — clearer channels + expectations.
- Shared **CTA band** component reused across pages.

## Out of scope

- Blog / CMS
- Analytics verification meta tags (Search Console / Bing) until IDs exist
- Dynamic sitemaps for private user content
- New custom domain

## Success criteria

- `/sitemap.xml` and `/robots.txt` resolve
- Marketing pages have unique meta + richer on-page sections
- Private app routes are disallowed / noindex
- Landing includes structured data
