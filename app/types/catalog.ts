/** One product, reduced to the fields this dashboard actually uses. */
export interface Product {
  id: number
  title: string
  brand: string
  category: string
  price: number
  stock: number
  rating: number
  discountPercentage: number
}

export type LoadStatus = 'idle' | 'loading' | 'ready' | 'error'

export type StockFilter = 'all' | 'in' | 'low' | 'out'

export type SortKey = 'title' | 'category' | 'price' | 'stock' | 'rating'

export type SortDirection = 'asc' | 'desc'

export interface CatalogFilters {
  search: string
  category: string
  stock: StockFilter
  maxPrice: number | null
}

export interface CatalogStats {
  count: number
  inventoryValue: number
  averagePrice: number
  averageRating: number
  lowStockCount: number
}

/** One bar in the chart. */
export interface CategoryPoint {
  label: string
  value: number
  highlight: boolean
}

export interface Page<T> {
  rows: T[]
  page: number
  totalPages: number
  from: number
  to: number
}
