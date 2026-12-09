<script setup lang="ts">
import type { StockFilter } from '~/types/catalog'
import { formatCategory, formatCurrency } from '~/utils/format'

defineProps<{
  categories: string[]
  priceCeiling: number
  resultCount: number
  totalCount: number
  isFiltered: boolean
}>()

defineEmits<{ reset: [] }>()

const search = defineModel<string>('search', { required: true })
const category = defineModel<string>('category', { required: true })
const stock = defineModel<StockFilter>('stock', { required: true })
const maxPrice = defineModel<number>('maxPrice', { required: true })

function onSearch(event: Event) {
  search.value = (event.target as HTMLInputElement).value
}

function onCategory(event: Event) {
  category.value = (event.target as HTMLSelectElement).value
}

function onStock(event: Event) {
  stock.value = (event.target as HTMLSelectElement).value as StockFilter
}

function onPrice(event: Event) {
  maxPrice.value = Number((event.target as HTMLInputElement).value)
}
</script>

<template>
  <section class="card filters" aria-label="Filters">
    <div class="filter-field">
      <label for="filter-search">Search</label>
      <input
        id="filter-search"
        type="search"
        :value="search"
        placeholder="Product or brand…"
        autocomplete="off"
        @input="onSearch"
      />
    </div>

    <div class="filter-field">
      <label for="filter-category">Category</label>
      <select id="filter-category" :value="category" @change="onCategory">
        <option value="">All categories</option>
        <option v-for="option in categories" :key="option" :value="option">
          {{ formatCategory(option) }}
        </option>
      </select>
    </div>

    <div class="filter-field">
      <label for="filter-stock">Stock</label>
      <select id="filter-stock" :value="stock" @change="onStock">
        <option value="all">Any stock</option>
        <option value="in">In stock (20+)</option>
        <option value="low">Low stock (1–19)</option>
        <option value="out">Out of stock</option>
      </select>
    </div>

    <div class="filter-field filter-price">
      <label for="filter-price">
        Max price
        <output class="filter-value">{{ formatCurrency(maxPrice) }}</output>
      </label>
      <input
        id="filter-price"
        type="range"
        min="0"
        :max="priceCeiling"
        step="10"
        :value="maxPrice"
        @input="onPrice"
      />
    </div>

    <div class="filter-actions">
      <p class="filter-summary" aria-live="polite">
        <strong>{{ resultCount }}</strong> of {{ totalCount }} products
      </p>
      <button v-if="isFiltered" class="btn btn-ghost" type="button" @click="$emit('reset')">
        Clear filters
      </button>
    </div>
  </section>
</template>
