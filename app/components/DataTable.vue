<script setup lang="ts">
import type { Product, SortDirection, SortKey } from '~/types/catalog'
import { formatCategory, formatCurrency, formatRating, stockLabel } from '~/utils/format'
import { stockLevel } from '~/utils/catalog'

const props = defineProps<{
  rows: Product[]
  sortKey: SortKey
  sortDirection: SortDirection
  page: number
  totalPages: number
  total: number
  from: number
  to: number
  pageSize: number
}>()

const emit = defineEmits<{
  sort: [key: SortKey]
  'update:page': [page: number]
  'update:pageSize': [size: number]
  clear: []
}>()

const columns: { key: SortKey; label: string; numeric: boolean }[] = [
  { key: 'title', label: 'Product', numeric: false },
  { key: 'category', label: 'Category', numeric: false },
  { key: 'price', label: 'Price', numeric: true },
  { key: 'stock', label: 'Stock', numeric: true },
  { key: 'rating', label: 'Rating', numeric: true }
]

/** A sliding window of five page buttons, so the pager never gets long. */
const pageNumbers = computed(() => {
  const size = 5
  const last = Math.min(props.totalPages, Math.max(1, props.page - 2) + size - 1)
  const first = Math.max(1, last - size + 1)
  const pages: number[] = []
  for (let page = first; page <= last; page += 1) pages.push(page)
  return pages
})

function ariaSort(key: SortKey): 'ascending' | 'descending' | 'none' {
  if (props.sortKey !== key) return 'none'
  return props.sortDirection === 'asc' ? 'ascending' : 'descending'
}

function onPageSize(event: Event) {
  emit('update:pageSize', Number((event.target as HTMLSelectElement).value))
}
</script>

<template>
  <section class="card panel table-panel" aria-labelledby="table-title">
    <header class="panel-header">
      <div>
        <h2 id="table-title">Products</h2>
        <p class="panel-subtitle">Click a column heading to sort.</p>
      </div>
    </header>

    <EmptyState v-if="rows.length === 0" @clear="$emit('clear')" />

    <template v-else>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th
                v-for="column in columns"
                :key="column.key"
                scope="col"
                :class="{ numeric: column.numeric }"
                :aria-sort="ariaSort(column.key)"
              >
                <button type="button" class="sort-button" @click="emit('sort', column.key)">
                  {{ column.label }}
                  <span class="sort-arrow" aria-hidden="true">
                    {{ sortKey === column.key ? (sortDirection === 'asc' ? '▲' : '▼') : '↕' }}
                  </span>
                </button>
              </th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="row in rows" :key="row.id">
              <td data-label="Product" class="cell-product">
                <span class="product-title">{{ row.title }}</span>
                <span class="product-brand">{{ row.brand }}</span>
              </td>
              <td data-label="Category">{{ formatCategory(row.category) }}</td>
              <td data-label="Price" class="numeric">{{ formatCurrency(row.price) }}</td>
              <td data-label="Stock">
                <span class="badge" :data-level="stockLevel(row.stock)">
                  {{ row.stock }}
                  <span class="sr-only">{{ stockLabel(row.stock) }}</span>
                </span>
              </td>
              <td data-label="Rating" class="numeric">
                {{ formatRating(row.rating) }}<span class="muted">/5</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <footer class="table-footer">
        <p class="table-count">Showing {{ from }}–{{ to }} of {{ total }}</p>

        <nav class="pager" aria-label="Pagination">
          <button
            class="pager-button"
            type="button"
            aria-label="Previous page"
            :disabled="page <= 1"
            @click="emit('update:page', page - 1)"
          >
            ‹
          </button>

          <button
            v-for="number in pageNumbers"
            :key="number"
            class="pager-button"
            type="button"
            :class="{ current: number === page }"
            :aria-current="number === page ? 'page' : undefined"
            @click="emit('update:page', number)"
          >
            {{ number }}
          </button>

          <button
            class="pager-button"
            type="button"
            aria-label="Next page"
            :disabled="page >= totalPages"
            @click="emit('update:page', page + 1)"
          >
            ›
          </button>
        </nav>

        <label class="page-size">
          Rows
          <select :value="pageSize" @change="onPageSize">
            <option :value="10">10</option>
            <option :value="25">25</option>
            <option :value="50">50</option>
          </select>
        </label>
      </footer>
    </template>
  </section>
</template>
