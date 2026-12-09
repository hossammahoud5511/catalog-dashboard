<script setup lang="ts">
const { theme, toggleTheme } = useTheme()

// The theme is only known in the browser, so the dynamic attributes are set
// after mount. Both icons are always rendered and CSS picks the visible one,
// which keeps the server HTML and the first client render identical.
const mounted = ref(false)
onMounted(() => {
  mounted.value = true
})

const label = computed(() => (theme.value === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'))
</script>

<template>
  <button
    class="btn btn-ghost theme-toggle"
    type="button"
    :title="mounted ? label : 'Toggle theme'"
    :aria-label="mounted ? label : 'Toggle theme'"
    :aria-pressed="mounted ? theme === 'dark' : undefined"
    @click="toggleTheme()"
  >
    <svg class="icon-sun" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <circle cx="12" cy="12" r="4.2" fill="currentColor" />
      <g stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
        <path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6" />
      </g>
    </svg>
    <svg class="icon-moon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d="M20.2 14.6A8.4 8.4 0 0 1 9.4 3.8a8.4 8.4 0 1 0 10.8 10.8Z" fill="currentColor" />
    </svg>
  </button>
</template>
