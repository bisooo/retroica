import type { MedusaProduct } from "@/lib/types/product.types"
import snapshot from "./showcase-snapshot.json"

/**
 * Showcase fallback: a frozen copy of the real catalog, captured from the last
 * storefront build that had a live Medusa backend (see `capturedFrom`).
 *
 * ProductService serves this only when a backend request fails, so the site
 * still renders as a showcase while Medusa is offline. Products from here are
 * flagged `showcase: true` and can't be added to the cart: they may have sold
 * since the snapshot was taken.
 *
 * The admin stays the master catalog. Don't edit products here; recapture the
 * snapshot or bring the backend back instead.
 */

const products: MedusaProduct[] = (snapshot.products as unknown as MedusaProduct[]).map((product) => ({
  ...product,
  showcase: true,
}))

const byHandle = new Map(products.map((product) => [product.handle, product]))
const handleGroups = snapshot.handles as Record<string, string[]>

function pick(handles: string[]): MedusaProduct[] {
  return handles.map((handle) => byHandle.get(handle)).filter((p): p is MedusaProduct => !!p)
}

export const showcaseSnapshot = {
  all(): MedusaProduct[] {
    return products
  },

  recent(limit: number): MedusaProduct[] {
    return pick(snapshot.newArrivals).slice(0, limit)
  },

  byHandle(handle: string): MedusaProduct | null {
    return byHandle.get(handle) ?? null
  },

  /** Products in a category or collection, by its storefront URL handle. */
  inGroup(handle: string): MedusaProduct[] {
    return pick(handleGroups[handle] ?? [])
  },

  search(query: string): MedusaProduct[] {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean)
    return products.filter((product) => {
      const haystack = [product.title, product.metadata?.brand].join(" ").toLowerCase()
      return terms.every((term) => haystack.includes(term))
    })
  },
}
