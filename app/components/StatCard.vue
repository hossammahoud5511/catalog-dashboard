<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string
    value: string
    hint?: string
  }>(),
  { hint: '' }
)
</script>

<template>
  <article class="card stat-card">
    <p class="stat-label">{{ label }}</p>
    <p class="stat-value">{{ value }}</p>
    <p v-if="hint" class="stat-hint">{{ hint }}</p>
  </article>
</template>
