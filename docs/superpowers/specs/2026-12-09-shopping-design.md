# Shopping (Phase 9) — Design

**Date:** 2026-12-09  
**Status:** Approved for implementation

## Goal

Live Amazon-backed shopping with text + inspiration-image search, private wishlists, in-app recommendations, and opt-in email digests. Flipkart and Myntra ship as provider stubs with honest unavailable states. No checkout; never invent products when Amazon is down.

## Locked decisions

- Retailers: Amazon (live), Flipkart + Myntra (stubs until keys)
- Search: text + inspiration image (vision → query → Amazon)
- Recommendations: in-app + opt-in email (SMTP/cron)
- Rank by style/budget/ratings — never commission
- Affiliate links always labeled

## Architecture

Provider registry → Zod normalize → upsert products/offers. App UI + wishlist + recommendations. Cron generates recs and emails opt-in users.

## Data

- `products`, `product_offers`, `product_reviews_summary`
- `wishlists`, `wishlist_items`
- `product_recommendations`
- `profiles.shopping_recs_email_opt_in`

## Surfaces

`/shopping`, `/shopping/wishlist`, `/shopping/[productId]`; soft links from Analyze/Wardrobe/Grooming; Home rec strip; primary nav + marketing Live.

## Out of scope

Checkout, auto-purchase, live Flipkart/Myntra APIs.
