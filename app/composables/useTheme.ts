export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'dashboard-theme'

/** Module-level ref: every component that calls useTheme() sees the same value. */
const theme = ref<Theme>('light')
let started = false

function apply(next: Theme) {
  theme.value = next
  document.documentElement.dataset.theme = next
}

/**
 * Dark mode with persistence. First visit follows the OS setting, after that the
 * user's choice wins and is stored in localStorage under the same key the
 * inline boot script in nuxt.config reads.
 */
export function useTheme() {
  if (import.meta.client && !started) {
    started = true
    const saved = window.localStorage.getItem(STORAGE_KEY)
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches

    if (saved === 'dark' || saved === 'light') apply(saved)
    else apply(prefersDark ? 'dark' : 'light')
  }

  function toggleTheme() {
    const next: Theme = theme.value === 'dark' ? 'light' : 'dark'
    apply(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Private mode can block storage; the theme still works for this session.
    }
  }

  return { theme, toggleTheme }
}
