# PLAN.md — retroica (storefront)
Lean status doc; full history is in HISTORY.md.

## Current status
Proof-of-concept storefront on Vercel; never live for orders. Browsing (home, category/collection pages with filters, search, product pages with image carousel and spec popups), a multi-currency cart (EUR, USD, GBP, CAD, AUD, CZK), a three-step checkout (contact, shipping, Stripe payment) and order confirmation all talk to Medusa. Customer reviews read from Supabase. Checkout can be switched off with the `enableCheckout` Edge Config flag (client-side only). Info pages: about, contact, FAQ, privacy, shipping. SEO: sitemap with product images, robots.txt.
Last code change: 2026-04-03 (reviews from Supabase, via v0).

## Data model
Owned by Medusa (products, variants, prices per currency, regions, carts, orders). Spec fields live in `product.metadata`. Reviews: Supabase `reviews(reviewer, date_reviewed, star_rating, message)`.

## Auth / access control summary
No customer accounts; guest checkout only. Medusa store API via publishable key. Supabase anon key, RLS allows public read of `reviews`.

## Open/Next
- [ ] Switch the default and base currency from EUR to CZK.
- [ ] Stop sending `shipping_size`/`weight` from the browser (backend computes it). Pairs with the backend fix.
- [ ] Remove `ignoreBuildErrors`/`ignoreDuringBuilds`; fix the 26 TS errors (product type casts); install ESLint.
- [ ] Purge product/category pages when an item sells (on-demand revalidation webhook from Medusa), or check stock live on the product page.
- [ ] Decide what happens to the shopper's chosen currency when the shipping country maps to a region with a different currency.
- [ ] Remove or protect `/test-medusa`; drop `mock-products` fallback on the home page.
- [ ] Reviews show placeholder product name/photo ("CAMERA NAME").
- [ ] Add `.env` (not only `.env*.local`) to `.gitignore`.
- Not verified in this review: a production build, a real checkout. Needs env vars and Stripe test keys.

## Future ideas
- Customer accounts and order lookup.
- Wishlist / "notify me" for sold-out categories.
- Upgrade to Next 16 + React 19 + Tailwind 4 (a decision, with its own session).

## Environment notes
- Needs the backend on :9000 locally, a publishable key, and regions configured in Medusa.
- `cart_id` in localStorage can point at a cart from another environment; clear it when switching backends.

## Deployment
Vercel, auto-deploy from `main`. Edge Config store holds `enableCheckout`.

## Verification plan
Playwright on the production build: browse, filter, search, add to cart, currency switch, checkout to the Stripe step in test mode. Both themes, phone width.
