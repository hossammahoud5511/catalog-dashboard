<script setup lang="ts">
const catalog = useCatalogStore()
</script>

<template>
  <div class="app-shell">
    <header class="app-header">
      <div class="brand">
        <span class="brand-mark" aria-hidden="true" />
        <span class="brand-text">
          <strong>Catalog analytics</strong>
          <small>Nuxt · TypeScript · Pinia</small>
        </span>
      </div>

      <div class="header-actions">
        <button
          class="btn btn-ghost"
          type="button"
          :disabled="catalog.isLoading"
          @click="catalog.load(true)"
        >
          {{ catalog.isLoading ? 'Refreshing…' : 'Refresh data' }}
        </button>
        <ThemeToggle />
      </div>
    </header>

    <main class="app-main">
      <slot />
    </main>

    <footer class="app-footer">
      Data from
      <a href="https://dummyjson.com" target="_blank" rel="noopener">dummyjson.com</a>,
      a public test API that needs no key.
    </footer>
  </div>
</template>
