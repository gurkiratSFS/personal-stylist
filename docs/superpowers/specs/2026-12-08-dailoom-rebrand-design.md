# DAILOOM Rebrand — Design Spec

Date: 2026-12-08  
Status: Approved for planning  
Related: Product naming, marketing chrome, favicon, docs rename

## Problem

The product is still labeled **Personal Stylist** / `personal-stylist` across UI chrome, metadata, package name, emails, and docs. A final brand asset (`public/logo.png`) and name **DAILOOM** are decided. Collapsed sidebar still uses a **PS** monogram; favicon is still the default Next.js icon.

## Goals

- Present the product as **DAILOOM** everywhere searchable (UI, metadata, package name, docs including `OVERVIEW.md` / phase docs).
- Use a crisp **D-mark** (icon only) wherever text does not fit: collapsed sidebar, favicon, tight chrome.
- In nav/auth/footer chrome: **D-mark + DAILOOM wordmark** (no tagline).
- Keep profession-role language (“personal stylist”) in AI prompts and similar non-product references.

## Non-goals

- Renaming the on-disk workspace / repo folder path (`personal-stylist`).
- Changing Supabase project refs, env var names, or clothing-item `brand` fields.
- Redesigning the full marketing visual system beyond brand name + logo placement.
- Pixel-perfect recreation of every detail of the full lockup in SVG (mark only must match closely).

## Decisions (locked)

| Topic | Choice |
| --- | --- |
| Rename scope | **C** — UI + package metadata + all searchable docs |
| Chrome treatment | **B** — D-mark + `DAILOOM` wordmark; mark alone when collapsed/favicon |
| Mark asset | **SVG** `public/logo-mark.svg` + shared `BrandLogo` component |
| Full lockup | Keep `public/logo.png` for optional marketing `full` variant |
| Display casing | **DAILOOM** (all caps, matching logo) |
| Profession language | Leave AI “personal stylist” role wording unchanged |

## Architecture

### Brand assets

- `public/logo.png` — existing full lockup (mark + DAILOOM + LOOK • LIVE • EVOLVE).
- `public/logo-mark.svg` — stylized D with muted-gold four-point star; transparent background; colors approx `#24211E` / `#C5AB8F`.
- `app/favicon.ico` (and Next metadata icons as needed) — generated/replaced from the mark.

### Component: `BrandLogo`

Shared component (e.g. `components/brand/brand-logo.tsx`) with variants:

| Variant | Rendering | Use |
| --- | --- | --- |
| `wordmark` | mark + **DAILOOM** text | site header, footer brand, auth, sidebar expanded, mobile app header, onboarding |
| `mark` | icon only | collapsed sidebar |
| `full` | `logo.png` image | optional marketing hero/lockup only if a surface needs the tagline |

Props: `variant`, `href` (optional Link wrap), `className`, accessible name via `aria-label` / alt text = “DAILOOM”.

Centralize product display name as a constant (e.g. `PRODUCT_NAME = "DAILOOM"`) so chrome does not hardcode drift.

### UI integration points

Replace text “Personal Stylist” / “PS” in:

- `components/marketing/site-header.tsx`
- `components/marketing/site-footer.tsx`
- `components/auth/auth-split.tsx`
- `components/app/app-sidebar.tsx` (expanded wordmark; collapsed mark)
- `components/app/app-shell.tsx` (mobile header)
- `components/onboarding/onboarding-wizard.tsx`
- Marketing / legal / contact / about / signup copy that names the product
- `app/layout.tsx` metadata titles
- `lib/email/smtp.ts` product attribution line

### Package & docs

- `package.json` / `package-lock.json` `name` → `dailoom` (npm-safe lowercase).
- Docs headers and product references: `AGENTS.md`, `docs/design-system.md`, `docs/phases/*`, parent `OVERVIEW.md`, `PLANS.md`, and any other product-name mentions under the repo root.
- Leave path/CLI notes that refer to the linked Supabase project slug `personal-stylist` only if that is the literal remote project name — clarify in docs that the **product** is DAILOOM while the linked project id/slug may still say `personal-stylist`.

### Explicit exclusions

- `lib/ai/vision/prompt.ts` — “professional personal stylist” = role, not product name.
- Similar profession phrasing in AI challenge prompts when describing the stylist role.
- Wardrobe schema/UI `brand` fields.

## Verification

1. Grep for `Personal Stylist`, product-facing `personal-stylist`, and chrome `PS`; remaining hits must be profession-role, path, or documented Supabase slug exceptions.
2. Spot-check: marketing header, auth, sidebar expanded/collapsed, mobile app header, browser tab favicon.
3. Confirm wordmark chrome shows mark + DAILOOM **without** tagline.

## Out of scope follow-ups

- Font matching the logo’s custom A (Λ) in CSS wordmark — optional later; chrome may use existing display/body fonts with tracking.
- Renaming git remote or Vercel project names (ops, not code).
