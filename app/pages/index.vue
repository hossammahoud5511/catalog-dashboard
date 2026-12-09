<script setup lang="ts">
import type { StockFilter } from '~/types/catalog'
import { formatCompactCurrency, formatCurrency, formatNumber, formatRating } from '~/utils/format'

const catalog = useCatalogStore()

// The fetch runs in the browser, so the built page is the same file for every
// visitor and the error state is real rather than a build-time failure.
onMounted(() => {
  catalog.load()
})

const search = computed({
  get: () => catalog.search,
  set: (value: string) => catalog.setSearch(value)
})

const category = computed({
  get: () => catalog.category,
  set: (value: string) => catalog.setCategory(value)
})

const stock = computed({
  get: () => catalog.stock,
  set: (value: StockFilter) => catalog.setStock(value)
})

const maxPrice = computed({
  get: () => catalog.maxPrice ?? catalog.priceCeiling,
  set: (value: number) => catalog.setMaxPrice(value)
})

const page = computed({
  get: () => catalog.pageOfItems.page,
  set: (value: number) => catalog.setPage(value)
})

const pageSize = computed({
  get: () => catalog.pageSize,
  set: (value: number) => catalog.setPageSize(value)
})

const statCards = computed(() => [
  {
    label: 'Products shown',
    value: formatNumber(catalog.stats.count),
    hint: `of ${formatNumber(catalog.items.length)} in the catalog`
  },
  {
    label: 'Inventory value',
    value: formatCompactCurrency(catalog.stats.inventoryValue),
    hint: 'price × stock, current filters'
  },
  {
    label: 'Average price',
    value: formatCurrency(catalog.stats.averagePrice),
    hint: 'mean of the products shown'
  },
  {
    label: 'Average rating',
    value: formatRating(catalog.stats.averageRating),
    hint: `out of 5 · ${formatNumber(catalog.stats.lowStockCount)} low or out of stock`
  }
])
</script>

<template>
  <div class="dashboard">
    <ErrorState
      v-if="catalog.status === 'error'"
      :message="catalog.errorMessage"
      @retry="catalog.retry()"
    />

    <!-- Nothing loaded yet: idle on the very first render, loading after mount.
         The prerendered HTML is this skeleton, so the first paint is never a
         dashboard full of zeros. -->
    <DashboardSkeleton v-else-if="catalog.items.length === 0" />

    <template v-else>
      <section class="intro">
        <h1>Catalog overview</h1>
        <p>
          Search, filter and sort a live product catalog, with totals recalculated for whatever
          you have selected.
        </p>
      </section>

      <FilterBar
        v-model:search="search"
        v-model:category="category"
        v-model:stock="stock"
        v-model:max-price="maxPrice"
        :categories="catalog.categories"
        :price-ceiling="catalog.priceCeiling"
        :result-count="catalog.filteredItems.length"
        :total-count="catalog.items.length"
        :is-filtered="catalog.hasActiveFilters"
        @reset="catalog.resetFilters()"
      />

      <section class="stats-grid" aria-label="Summary">
        <StatCard
          v-for="card in statCards"
          :key="card.label"
          :label="card.label"
          :value="card.value"
          :hint="card.hint"
        />
      </section>

      <div class="panel-grid">
        <ChartPanel :points="catalog.categoryBreakdown" :total="catalog.stats.count" />

        <DataTable
          v-model:page="page"
          v-model:page-size="pageSize"
          :rows="catalog.pageOfItems.rows"
          :sort-key="catalog.sortKey"
          :sort-direction="catalog.sortDirection"
          :total="catalog.sortedItems.length"
          :total-pages="catalog.pageOfItems.totalPages"
          :from="catalog.pageOfItems.from"
          :to="catalog.pageOfItems.to"
          @sort="catalog.toggleSort($event)"
          @clear="catalog.resetFilters()"
        />
      </div>
    </template>
  </div>
</template>
