import type { Product } from '~/types/catalog'

/** The API is slow sometimes; give up after this long and show the error state. */
export const REQUEST_TIMEOUT_MS = 8000

const FIELDS = 'id,title,brand,category,price,stock,rating,discountPercentage'

/** What dummyjson.com actually sends: every field is optional until we check it. */
interface RawProduct {
  id?: number
  title?: string
  brand?: string
  category?: string
  price?: number
  stock?: number
  rating?: number
  discountPercentage?: number
}

interface ProductsResponse {
  products?: RawProduct[]
  total?: number
}

function toNumber(value: number | undefined): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0
}

function toText(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim()
  return trimmed ? trimmed : fallback
}

/** Turns one API row into a Product with no missing fields, so components never guard. */
export function toProduct(raw: RawProduct, index: number): Product {
  return {
    id: typeof raw.id === 'number' ? raw.id : index,
    title: toText(raw.title, 'Untitled product'),
    brand: toText(raw.brand, 'No brand'),
    category: toText(raw.category, 'uncategorised'),
    price: toNumber(raw.price),
    stock: toNumber(raw.stock),
    rating: toNumber(raw.rating),
    discountPercentage: toNumber(raw.discountPercentage)
  }
}

/**
 * Fetches the whole catalog in one request. `limit=0` means "no limit" in the
 * dummyjson API, which is why 194 products arrive in a single response.
 */
export async function fetchProducts(baseUrl: string, signal?: AbortSignal): Promise<Product[]> {
  const url = `${baseUrl.replace(/\/+$/, '')}/products?limit=0&select=${FIELDS}`
  const response = await fetch(url, { signal, headers: { Accept: 'application/json' } })

  if (!response.ok) {
    throw new Error(`The API answered ${response.status} ${response.statusText}.`)
  }

  const data = (await response.json()) as ProductsResponse

  if (!Array.isArray(data.products)) {
    throw new Error('The API answered with a shape this dashboard does not understand.')
  }

  return data.products.map(toProduct)
}
