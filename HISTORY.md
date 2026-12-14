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

## 2026-12-14: showcase mode while Medusa is offline
The Railway backend was shut down, so grids were empty and product pages said "PRODUCT NOT FOUND".
- Captured a snapshot of the real catalog (149 products, Etsy image URLs, specs, all currency prices, category/collection membership) from the Vercel production deployment of 2026-04-03, which still served its ISR pages with full data. Full image galleries for 27 products; the rest show their thumbnail only. Raw pages and the capture scripts are in the project files under `storefront-snapshot/`.
- `src/lib/data/showcase.ts` + `showcase-snapshot.json`: the only fallback. `ProductService` serves it when Medusa is unreachable (network error, 5xx, or 404 from a host with no Medusa); other 4xx still return empty. Loaded with a dynamic import so it isn't in client bundles.
- Showcase products are flagged `showcase: true`; the product page shows "SHOWCASE ONLY" and the cart buttons are disabled (rule 1: snapshot items may have sold).
- Removed `mock-products.ts` (the old Contax T2 fallback in New Arrivals).
- Fixed `/search?q=…` showing 0 products: the grid treated `q` as a metadata filter.
- Verified: `npm run build` with the backend down (149 product pages prerendered from the snapshot), Playwright on home, /photo, /olympus-mju, product pages (desktop + 390px, light + dark), /search and the mobile search modal. With the local backend up: live products shown, no snapshot, unknown handles still "not found". tsc: 20 errors, down from 26, none new. Not verified: ESLint (not installed), a real Vercel deploy, and what the dead Railway URL actually returns (assumed DNS failure or 404).
