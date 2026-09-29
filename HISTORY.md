# HISTORY.md — retroica (storefront)
Append-only. One section per session, newest at the bottom. Never rewrite past entries.

## Pre-history (2025-10-28 to 2026-04-03), reconstructed from git log on 2026-09-29
Reconstructed from commit messages only; no session notes existed, so "verified" is unknown for all of it.
- 2025-10-28/29: Medusa JS SDK client, product fetching, category/collection unification, product grid, image carousel.
- 2025-11-01: Vercel image optimization, skeleton loading states, Vercel Analytics + Speed Insights, product search. About ten commits fighting scroll-lock and layout shift on the product page ("scroll fix ???"): the root cause was never written down.
- 2025-11-02/06: font switch, condition rating colors, work-in-progress popup.
- 2025-11-08: ISR (1 day) on product and category pages, pagination removed and search params dropped from category pages to allow ISR, SEO and sitemap with images, footer info pages.
- 2025-11-16: currency support, cart, checkout with Medusa shipping + Stripe, `enableCheckout` Edge Config flag.
- 2025-11-23: shipping calculator fix, cart drawer mobile layout, buy now + share, touchscreen navbar fixes.
- 2025-12-03: image transformation tuning (webp only, 31-day cache, fewer sizes).
- 2026-03-01/02: search fix, spec info popups, product filters.
- 2026-04-03: customer reviews from Supabase (built through v0; included debugging an RLS policy that blocked anonymous reads).
