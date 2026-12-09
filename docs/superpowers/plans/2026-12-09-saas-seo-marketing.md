# SaaS SEO + Marketing Content Implementation Plan

> **For agentic workers:** Implement task-by-task. Steps use checkbox syntax.

**Goal:** Add sitemap/robots/metadata/JSON-LD and expand marketing pages with SEO + conversion content.

**Architecture:** Next.js Metadata API (`sitemap.ts`, `robots.ts`), shared `lib/seo` helpers, content modules in `lib/marketing`, reusable marketing section components.

**Tech Stack:** Next.js 16 App Router, TypeScript, existing marketing layout/components.

## Global Constraints

- Canonical base: `APP_URL` → `https://personalstylist-beep.vercel.app`
- Preserve existing visual language (Fraunces/Source Sans, mist/ink surfaces)
- Do not invent fake social proof numbers
- Keep privacy claims consistent with existing privacy copy

---

### Task 1: SEO site helpers + sitemap + robots

**Files:**
- Create `lib/seo/site.ts`
- Create `lib/seo/metadata.ts`
- Create `app/sitemap.ts`
- Create `app/robots.ts`

- [ ] Add `getSiteUrl()`, default description, OG defaults
- [ ] Export marketing route list for sitemap
- [ ] Implement `sitemap.ts` and `robots.ts`

### Task 2: Root + layout metadata / noindex

**Files:**
- Modify `app/layout.tsx`
- Modify `app/(app)/layout.tsx`
- Modify `app/(auth)/layout.tsx` (noindex only sensitive auth pages via page metadata for update/forgot; login/signup stay indexable)
- Modify `app/(onboarding)/layout.tsx`
- Modify marketing page metadata exports

- [ ] Set `metadataBase`, openGraph, twitter on root
- [ ] noindex app + onboarding layouts
- [ ] noindex forgot/update password pages

### Task 3: JSON-LD + marketing content modules

**Files:**
- Create `components/seo/json-ld.tsx`
- Modify `lib/marketing/content.ts`
- Create marketing section components (FAQ, audience, CTA)

- [ ] Add FAQ, audiences, feature bullets, page SEO copy
- [ ] JSON-LD helper component

### Task 4: Expand marketing pages

**Files:**
- Modify landing, features, how-it-works, about, contact
- Optionally light SEO descriptions on privacy/terms

- [ ] Wire new sections + metadata + JSON-LD on landing

### Task 5: Verify

- [ ] `npm run lint` / build sanity for touched routes
