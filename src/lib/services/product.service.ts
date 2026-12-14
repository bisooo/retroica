import { sdk } from "@/lib/sdk"
import type { MedusaProduct } from "@/lib/types/product.types"
import { isCollection } from "@/lib/config/collections"

const PRODUCT_FIELDS = "id,title,handle,thumbnail,*variants,*variants.prices,*variants.calculated_price,metadata"
const PRODUCT_DETAIL_FIELDS = "id,title,handle,thumbnail,weight,*images,*variants,*variants.prices,metadata"

type Showcase = typeof import("@/lib/data/showcase").showcaseSnapshot

/**
 * True when the error means the backend isn't there at all: a network failure,
 * a 5xx, or a 404 (Medusa's list endpoints answer 200 with an empty list, so a
 * 404 comes from a host with no Medusa behind it, e.g. a removed Railway app).
 * Other 4xx come from a running Medusa rejecting the request and are not hidden.
 */
function isBackendUnavailable(error: unknown): boolean {
  const status = (error as { status?: unknown })?.status
  if (typeof status !== "number") return true
  return status >= 500 || status === 404
}

let warnedShowcase = false

/**
 * Runs a Medusa request. If the backend is unavailable, answers from the showcase
 * snapshot instead; on any other error, returns `empty` as before. The snapshot
 * is imported lazily so it stays out of client bundles until it's needed.
 */
async function withShowcaseFallback<T>(
  request: () => Promise<T>,
  fallback: (showcase: Showcase) => T,
  empty: T,
): Promise<T> {
  try {
    return await request()
  } catch (error) {
    if (!isBackendUnavailable(error)) return empty

    if (!warnedShowcase) {
      warnedShowcase = true
      console.warn("[ProductService] Medusa unavailable, serving showcase snapshot:", (error as Error)?.message ?? error)
    }
    const { showcaseSnapshot } = await import("@/lib/data/showcase")
    return fallback(showcaseSnapshot)
  }
}

const collectionIdCache = new Map<string, string>()
const categoryIdCache = new Map<string, string>()

export class ProductService {
  private static async getCollectionId(handle: string): Promise<string | null> {
    if (collectionIdCache.has(handle)) {
      return collectionIdCache.get(handle)!
    }

    // Errors propagate so the caller can fall back to the showcase snapshot.
    const { collections } = await sdk.store.collection.list({ handle }, {
      next: { revalidate: 86400 },
    } as any)

    if (collections && collections.length > 0) {
      const id = collections[0].id
      collectionIdCache.set(handle, id)
      return id
    }

    return null
  }

  private static async getCategoryId(handle: string): Promise<string | null> {
    if (categoryIdCache.has(handle)) {
      return categoryIdCache.get(handle)!
    }

    // Errors propagate so the caller can fall back to the showcase snapshot.
    const { product_categories } = await sdk.store.category.list({ handle }, {
      next: { revalidate: 86400 },
    } as any)

    if (product_categories && product_categories.length > 0) {
      const id = product_categories[0].id
      categoryIdCache.set(handle, id)
      return id
    }

    return null
  }

  static async getRecentProducts(limit = 8): Promise<MedusaProduct[]> {
    return withShowcaseFallback(
      async () => {
        const response = await sdk.store.product.list(
          {
            fields: PRODUCT_FIELDS,
            limit,
            order: "-created_at",
          },
          {
            next: { revalidate: 86400 },
          } as any,
        )
        return response.products as MedusaProduct[]
      },
      (showcase) => showcase.recent(limit),
      [],
    )
  }

  static async getProductByHandle(handle: string): Promise<MedusaProduct | null> {
    return withShowcaseFallback(
      async () => {
        const response = await sdk.store.product.list(
          {
            handle,
            fields: PRODUCT_DETAIL_FIELDS,
            limit: 1,
          },
          {
            next: { revalidate: 86400 },
          } as any,
        )

        if (response.products && response.products.length > 0) {
          return response.products[0] as MedusaProduct
        }

        return null
      },
      (showcase) => showcase.byHandle(handle),
      null,
    )
  }

  static async searchProducts(query: string): Promise<MedusaProduct[]> {
    return withShowcaseFallback(
      async () => {
        const response = await sdk.store.product.list(
          {
            q: query,
            fields: PRODUCT_FIELDS,
            limit: 1000,
          },
          {
            next: { revalidate: 3600 },
          } as any,
        )

        return response.products as MedusaProduct[]
      },
      (showcase) => showcase.search(query),
      [],
    )
  }

  static async getAllProducts(): Promise<MedusaProduct[]> {
    return withShowcaseFallback(
      async () => {
        const response = await sdk.store.product.list(
          {
            fields: PRODUCT_FIELDS,
            limit: 1000,
          },
          {
            next: { revalidate: 86400 },
          } as any,
        )

        return response.products as MedusaProduct[]
      },
      (showcase) => showcase.all(),
      [],
    )
  }

  static async getAllProductHandles(): Promise<string[]> {
    return withShowcaseFallback(
      async () => {
        const response = await sdk.store.product.list(
          {
            fields: "handle",
            limit: 1000,
          },
          {
            next: { revalidate: 86400 },
          } as any,
        )

        return response.products.map((p) => p.handle).filter((handle): handle is string => !!handle)
      },
      (showcase) => showcase.all().map((p) => p.handle),
      [],
    )
  }

  static async getAllProductsByHandle(handle: string): Promise<MedusaProduct[]> {
    return withShowcaseFallback(
      () => (isCollection(handle) ? this.getAllProductsByCollection(handle) : this.getAllProductsByCategory(handle)),
      (showcase) => showcase.inGroup(handle),
      [],
    )
  }

  // These two throw when Medusa is unreachable; getAllProductsByHandle handles the fallback.
  private static async getAllProductsByCollection(collectionHandle: string): Promise<MedusaProduct[]> {
    const collectionId = await this.getCollectionId(collectionHandle)
    if (!collectionId) return []

    const response = await sdk.store.product.list(
      {
        collection_id: [collectionId],
        fields: PRODUCT_FIELDS,
        limit: 1000,
      },
      {
        next: { revalidate: 86400 },
      } as any,
    )

    return response.products as MedusaProduct[]
  }

  private static async getAllProductsByCategory(categoryHandle: string): Promise<MedusaProduct[]> {
    const categoryId = await this.getCategoryId(categoryHandle)
    if (!categoryId) return []

    const response = await sdk.store.product.list(
      {
        category_id: [categoryId],
        fields: PRODUCT_FIELDS,
        limit: 1000,
      },
      {
        next: { revalidate: 86400 },
      } as any,
    )

    return response.products as MedusaProduct[]
  }
}
