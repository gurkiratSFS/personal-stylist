# DAILOOM Rebrand Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebrand the product to DAILOOM across UI chrome, metadata, package name, favicon, and searchable docs, with a shared BrandLogo (mark + wordmark).

**Architecture:** Add `lib/brand.ts` (`PRODUCT_NAME`) and `components/brand/brand-logo.tsx` variants (`mark` | `wordmark` | `full`). Ship `public/logo-mark.svg` and Next `app/icon.svg` from the D+star mark. Replace product name strings; leave profession-role “personal stylist” and path/Supabase slug references.

**Tech Stack:** Next.js App Router, React, TypeScript, existing Tailwind/fonts.

## Global Constraints

- Display name: **DAILOOM** (all caps)
- Chrome: D-mark + DAILOOM, no tagline; collapsed = mark only
- npm package name: `dailoom`
- Do not rename on-disk folder `personal-stylist`
- Do not change AI profession prompts or wardrobe `brand` fields
- Supabase project slug may remain `personal-stylist` with a clarifying note in AGENTS.md

---

### Task 1: Brand constant, SVG mark, BrandLogo, favicon

**Files:**
- Create: `lib/brand.ts`
- Create: `public/logo-mark.png` (cropped D-mark from `logo.png`, transparent bg)
- Keep: `public/logo-mark.svg` (vector fallback / reference)
- Create: `components/brand/brand-logo.tsx`
- Create: `app/icon.png`, `app/apple-icon.png` (replace default favicon via App Router)
- Delete: `app/favicon.ico` when present

**Interfaces:**
- Produces: `PRODUCT_NAME = "DAILOOM"`; `BrandLogo({ variant, href?, className?, showTagline? })`

- [ ] **Step 1:** Add `lib/brand.ts` exporting `PRODUCT_NAME`.
- [ ] **Step 2:** Add `public/logo-mark.svg` (charcoal D + `#C5AB8F` star, transparent bg).
- [ ] **Step 3:** Add `BrandLogo` with mark/wordmark/full variants.
- [ ] **Step 4:** Add `app/icon.svg` from the same mark; remove obsolete `app/favicon.ico` if present.
- [ ] **Step 5:** Verify mark renders (dev server / open SVG).

### Task 2: Wire BrandLogo into chrome

**Files:**
- Modify: `components/marketing/site-header.tsx`
- Modify: `components/marketing/site-footer.tsx`
- Modify: `components/auth/auth-split.tsx`
- Modify: `components/app/app-sidebar.tsx`
- Modify: `components/app/app-shell.tsx`
- Modify: `components/onboarding/onboarding-wizard.tsx`
- Modify: `app/layout.tsx`

- [ ] **Step 1:** Replace text logos with `BrandLogo` wordmark/mark as specified in the design.
- [ ] **Step 2:** Update metadata titles to DAILOOM.
- [ ] **Step 3:** Spot-check header, auth, sidebar collapsed/expanded, mobile header.

### Task 3: Product copy + package name

**Files:**
- Modify marketing/auth/profile/email pages listed in the design spec
- Modify: `package.json`, `package-lock.json` name → `dailoom`

- [ ] **Step 1:** Replace user-facing “Personal Stylist” with DAILOOM.
- [ ] **Step 2:** Rename package `name` to `dailoom`.
- [ ] **Step 3:** Grep UI/src for leftover “Personal Stylist” (exclude profession prompts).

### Task 4: Docs rename

**Files:**
- Modify: `AGENTS.md`, `docs/design-system.md`, `docs/phases/00-foundation.md`, parent `PLANS.md`, parent `OVERVIEW.md` (working name / Looksy notes → DAILOOM)
- Any other searchable product-name hits under the repo root

- [ ] **Step 1:** Update docs; clarify Supabase slug vs product name in AGENTS.md.
- [ ] **Step 2:** Final grep verification per design spec.

### Task 5: Verification

- [ ] Grep leftovers; confirm exceptions only.
- [ ] Visual check of chrome + favicon.
