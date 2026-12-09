<script setup lang="ts">
defineEmits<{ clear: [] }>()
</script>

<template>
  <div class="empty-state">
    <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
      <rect x="7" y="12" width="34" height="26" rx="4" fill="none" stroke="currentColor" stroke-width="2" />
      <path d="M7 20h34M17 26h14" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      <circle cx="35" cy="35" r="8" fill="none" stroke="currentColor" stroke-width="2" />
      <path d="m41 41 4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
    </svg>
    <h3>No products match these filters</h3>
    <p>Try a shorter search, another category, or a higher price limit.</p>
    <button class="btn" type="button" @click="$emit('clear')">Clear filters</button>
  </div>
</template>
