<script setup lang="ts">
defineProps<{ message: string }>()
defineEmits<{ retry: [] }>()
</script>

<template>
  <section class="card error-state" role="alert">
    <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
      <circle cx="24" cy="24" r="18" fill="none" stroke="currentColor" stroke-width="2" />
      <path d="M24 14v12" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
      <circle cx="24" cy="32" r="1.8" fill="currentColor" />
    </svg>
    <h2>The catalog could not be loaded</h2>
    <p class="error-message">{{ message }}</p>
    <p class="error-hint">
      The dashboard reads its data from dummyjson.com. If that host is down or blocked, this is
      what a visitor sees.
    </p>
    <button class="btn btn-primary" type="button" @click="$emit('retry')">Try again</button>
  </section>
</template>
