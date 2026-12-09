import type { CatalogFilters, CatalogStats, CategoryPoint, Page, Product, SortDirection, SortKey } from '~/types/catalog'
import { formatCategory } from '~/utils/format'

export const LOW_STOCK_THRESHOLD = 20
export const PAGE_SIZES = [10, 25, 50]

export type StockLevel = 'out' | 'low' | 'in'

export function stockLevel(stock: number): StockLevel {
  if (stock === 0) return 'out'
  if (stock < LOW_STOCK_THRESHOLD) return 'low'
  return 'in'
}

function matchesStock(stock: number, filter: CatalogFilters['stock']): boolean {
  if (filter === 'all') return true
  return stockLevel(stock) === filter
}

/** Search, category, stock and price, in that order. Pure: same input, same output. */
export function filterProducts(items: Product[], filters: CatalogFilters): Product[] {
  const needle = filters.search.trim().toLowerCase()

  return items.filter((item) => {
    if (needle && !`${item.title} ${item.brand}`.toLowerCase().includes(needle)) return false
    if (filters.category && item.category !== filters.category) return false
    if (!matchesStock(item.stock, filters.stock)) return false
    if (filters.maxPrice !== null && item.price > filters.maxPrice) return false
    return true
  })
}

export function sortProducts(items: Product[], key: SortKey, direction: SortDirection): Product[] {
  const factor = direction === 'asc' ? 1 : -1

  return [...items].sort((a, b) => {
    if (key === 'title' || key === 'category') return a[key].localeCompare(b[key]) * factor
    if (a[key] === b[key]) return a.id - b.id
    return (a[key] - b[key]) * factor
  })
}

export function paginate<T>(items: T[], page: number, pageSize: number): Page<T> {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))
  const current = Math.min(Math.max(page, 1), totalPages)
  const start = (current - 1) * pageSize
  const rows = items.slice(start, start + pageSize)

  return {
    rows,
    page: current,
    totalPages,
    from: items.length === 0 ? 0 : start + 1,
    to: start + rows.length
  }
}

export function computeStats(items: Product[]): CatalogStats {
  if (items.length === 0) {
    return { count: 0, inventoryValue: 0, averagePrice: 0, averageRating: 0, lowStockCount: 0 }
  }

  let inventoryValue = 0
  let priceTotal = 0
  let ratingTotal = 0
  let lowStockCount = 0

  for (const item of items) {
    inventoryValue += item.price * item.stock
    priceTotal += item.price
    ratingTotal += item.rating
    if (stockLevel(item.stock) !== 'in') lowStockCount += 1
  }

  return {
    count: items.length,
    inventoryValue,
    averagePrice: priceTotal / items.length,
    averageRating: ratingTotal / items.length,
    lowStockCount
  }
}

/**
 * Counts products per category for the chart. Small categories are rolled into
 * "Other" so the chart never grows past `limit` bars.
 */
export function buildCategoryBreakdown(items: Product[], selectedCategory: string, limit = 6): CategoryPoint[] {
  const counts = new Map<string, number>()

  for (const item of items) {
    counts.set(item.category, (counts.get(item.category) ?? 0) + 1)
  }

  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1])
  const head = sorted.slice(0, limit - 1)
  const tail = sorted.slice(limit - 1)
  const other = tail.reduce((total, [, count]) => total + count, 0)

  const points: CategoryPoint[] = head.map(([category, count]) => ({
    label: formatCategory(category),
    value: count,
    highlight: category === selectedCategory
  }))

  if (other > 0) {
    points.push({ label: `Other (${tail.length})`, value: other, highlight: false })
  }

  return points
}
