# Phase 9 — Shopping

Amazon-backed shopping with honest Flipkart/Myntra stubs — never a fake catalog.

## Product

- **`/shopping`** — text + inspiration-image search, budget/style filters, provider banner
- **`/shopping/[productId]`** — offers, affiliate-labeled link, wishlist
- **`/shopping/wishlist`** — private saves
- Soft CTAs from Analyze / Wardrobe / Grooming
- Home **Recommended for you** strip
- Opt-in email digests via SMTP cron

## Data

- `products`, `product_offers`, `product_reviews_summary`, `wishlists`, `wishlist_items`, `product_recommendations`
- `profiles.shopping_recs_email_opt_in`
- RLS: authenticated read on active catalog; wishlists/recs own only

## Ops

- Env: `AMAZON_ACCESS_KEY`, `AMAZON_SECRET_KEY`, `AMAZON_PARTNER_TAG`, `AMAZON_MARKETPLACE`
- Cron: `/api/cron/shopping-recs` (weekly) for rec generation + opt-in email
- Flipkart/Myntra lanes unavailable until configured

## Out of scope

- Checkout / auto-purchase
- Live Flipkart/Myntra fetch
