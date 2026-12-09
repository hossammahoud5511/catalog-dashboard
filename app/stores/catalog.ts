import { defineStore } from 'pinia'
import { fetchProducts, REQUEST_TIMEOUT_MS } from '~/services/catalog'
import type { LoadStatus, Page, Product, SortDirection, SortKey, StockFilter } from '~/types/catalog'
import { buildCategoryBreakdown, computeStats, filterProducts, paginate, sortProducts } from '~/utils/catalog'

const DEFAULT_PAGE_SIZE = 10

/**
 * Everything the dashboard knows lives here: the products, the request state,
 * and the filter/sort/page choices. Components read it and call actions; they
 * never filter or sort on their own, so there is only one copy of each rule.
 */
export const useCatalogStore = defineStore('catalog', {
  state: () => ({
    items: [] as Product[],
    status: 'idle' as LoadStatus,
    errorMessage: '',
    search: '',
    category: '',
    stock: 'all' as StockFilter,
    maxPrice: null as number | null,
    sortKey: 'title' as SortKey,
    sortDirection: 'asc' as SortDirection,
    page: 1,
    pageSize: DEFAULT_PAGE_SIZE
  }),

  getters: {
    isLoading: (state): boolean => state.status === 'loading',

    hasActiveFilters(state): boolean {
      return (
        state.search.trim() !== '' ||
        state.category !== '' ||
        state.stock !== 'all' ||
        state.maxPrice !== null
      )
    },

    /** Every category present in the data, sorted, for the dropdown. */
    categories(state): string[] {
      return [...new Set(state.items.map((item) => item.category))].sort((a, b) => a.localeCompare(b))
    },

    /** Highest price rounded up to the next $10, so the range slider has a sane end. */
    priceCeiling(state): number {
      if (state.items.length === 0) return 0
      const highest = Math.max(...state.items.map((item) => item.price))
      return Math.ceil(highest / 10) * 10
    },

    /**
     * Search, stock and price applied but NOT category: the chart compares
     * categories, so it needs the other categories to stay visible.
     */
    comparableItems(state): Product[] {
      return filterProducts(state.items, {
        search: state.search,
        category: '',
        stock: state.stock,
        maxPrice: state.maxPrice
      })
    },

    filteredItems(state): Product[] {
      return filterProducts(state.items, {
        search: state.search,
        category: state.category,
        stock: state.stock,
        maxPrice: state.maxPrice
      })
    },

    sortedItems(): Product[] {
      return sortProducts(this.filteredItems, this.sortKey, this.sortDirection)
    },

    pageOfItems(): Page<Product> {
      return paginate(this.sortedItems, this.page, this.pageSize)
    },

    stats(): ReturnType<typeof computeStats> {
      return computeStats(this.filteredItems)
    },

    categoryBreakdown(): ReturnType<typeof buildCategoryBreakdown> {
      return buildCategoryBreakdown(this.comparableItems, this.category)
    }
  },

  actions: {
    async load(force = false) {
      if (this.status === 'loading') return
      if (!force && this.status === 'ready') return

      const baseUrl = useRuntimeConfig().public.apiBase as string
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

      this.status = 'loading'
      this.errorMessage = ''

      try {
        this.items = await fetchProducts(baseUrl, controller.signal)
        this.status = 'ready'
      } catch (error) {
        this.errorMessage = describeError(error)
        this.status = 'error'
      } finally {
        clearTimeout(timer)
      }
    },

    retry() {
      this.load(true)
    },

    setSearch(value: string) {
      this.search = value
      this.page = 1
    },

    setCategory(value: string) {
      this.category = value
      this.page = 1
    },

    setStock(value: StockFilter) {
      this.stock = value
      this.page = 1
    },

    setMaxPrice(value: number) {
      this.maxPrice = value
      this.page = 1
    },

    /** Clicking the same column flips the direction; a new column starts ascending. */
    toggleSort(key: SortKey) {
      if (this.sortKey === key) {
        this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc'
      } else {
        this.sortKey = key
        this.sortDirection = 'asc'
      }
      this.page = 1
    },

    setPage(value: number) {
      this.page = value
    },

    setPageSize(value: number) {
      this.pageSize = value
      this.page = 1
    },

    resetFilters() {
      this.search = ''
      this.category = ''
      this.stock = 'all'
      this.maxPrice = null
      this.page = 1
    }
  }
})

function describeError(error: unknown): string {
  if (error instanceof DOMException && error.name === 'AbortError') {
    return `The request took longer than ${REQUEST_TIMEOUT_MS / 1000} seconds, so it was cancelled.`
  }
  if (error instanceof TypeError) {
    return 'The browser could not reach the API. Check the connection, or try again in a moment.'
  }
  if (error instanceof Error) return error.message
  return 'Something went wrong while loading the catalog.'
}
