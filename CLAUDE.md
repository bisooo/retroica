# CLAUDE.md — retroica (storefront)

Public webstore for Retroica, a Czech retro electronics business. Proof of concept: not live for orders yet. Next.js 14.2 App Router + React 18, Tailwind 3 + shadcn/Radix, Medusa JS SDK against `retroica-backend`, Stripe Elements, Supabase for reviews only.
Cross-repo map and decisions: `retroica-admin/docs/SYSTEM.md`. Status and roadmap: `PLAN.md`. Session log: `HISTORY.md` (grep it, don't read it whole).

## Hard rules: do not violate these while moving fast
0. **The admin is the master catalog.** Products reach this store through Medusa, which is fed from `retroica-admin`. Don't add product data that only exists here.
1. **Every item is unique.** Quantity is always 1. Never show a sold item as buyable without a live stock check at add-to-cart and at checkout.
2. **Prices and shipping are decided by the backend.** Never send a price, weight, size or shipping amount from the browser and trust it. The current `calculateShippingData()` in `src/app/checkout/page.tsx` breaks this rule and is on the fix list.
3. **Feature flags that matter are enforced server-side.** The `enableCheckout` Edge Config flag only disables a button today; a real kill switch must also be enforced in the backend.
4. **No secrets in `NEXT_PUBLIC_*`.** Only the Medusa publishable key, Stripe publishable key and Supabase anon key belong there. Supabase access is governed by RLS on the tables, not by this code.
5. **CZK is the base currency** (the code still defaults to EUR; changing that is on the plan). **Money is formatted from the cart's currency.** The currency the shopper picked, the cart's region currency and the shipping country's region can disagree; always show what Medusa will actually charge.
6. **Type and lint errors are not hidden.** `next.config.mjs` currently sets `ignoreBuildErrors` and `ignoreDuringBuilds`; don't add new errors while that is being removed.

## Commands
- `npm run dev` (port 3000; needs the backend on :9000, see `retroica-backend/start-dev.sh`)
- `npx tsc --noEmit` (26 known errors in `src/lib/services/product.service.ts`, `MedusaProduct` vs `StoreProduct` casts)
- `npm run build`
- Lint: ESLint is not installed yet (`next lint` fails). Add `eslint` + `eslint-config-next@14` before relying on it.
- Package manager: npm (`package-lock.json`). Don't mix in pnpm here.

## Framework notes
- This is **Next 14**, not 15/16. `middleware.ts` (not `proxy.ts`), `cookies()` is sync, no `"use cache"`. Check `node_modules/next/dist/docs` or the v14 docs before using an API. Upgrading is a decision for B, not something to do in passing.
- Caching: product, category and sitemap pages use ISR with `revalidate = 86400`, and the Medusa SDK fetches carry the same 1-day revalidate. A sale does not purge anything yet.
- Cart id and preferred currency live in `localStorage` (`cart_id`, `preferred_currency`).
- Product specs come from Medusa `product.metadata` (`condition`, `shipping_size`, `brand`, `category`, `subcategory`, `delivery_includes`, plus free-form spec keys shown by `MetadataService`).

## Design
Brutalist black/white, 2px borders, Helvetica headings + AA00BusinessSystem body font, dark mode via `next-themes`. Keep new UI inside that system; restyle shadcn components to it.

## Verification
- UI changes: drive the real flow with Playwright MCP (`.mcp.json`), check both themes and a phone-width viewport.
- Checkout: Stripe test mode and a disposable test cart only. Never place orders against production data or live keys from a cloud session.
- Every round: `npx tsc --noEmit`, lint (once installed), `npm run build`. Report what was not verified.

## Git
- Commit as B: author and committer `Basel <baselsamy1999@gmail.com>`. No Claude author, no `Co-Authored-By` or "Generated with Claude Code" trailers.
- No branches or PRs. Push small commits straight to `main` once the work is planned, reviewed and verified. Rebase onto `origin/main` first.
- One-line imperative commit messages under ~60 chars.
- Pushing `main` deploys to Vercel.
