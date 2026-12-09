// GitHub Pages serves a project site from /<repo-name>/, so the base path comes
// from the environment. Locally it stays '/'. The deploy workflow sets it.
const rawBase = process.env.NUXT_APP_BASE_URL || '/'
const baseURL = rawBase.endsWith('/') ? rawBase : `${rawBase}/`

// Runs before the page paints, so the saved theme is applied without a flash of
// the wrong colours. It reads the same localStorage key as useTheme().
const themeBootScript = `
try {
  var saved = localStorage.getItem('dashboard-theme');
  var dark = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
} catch (error) {}
`

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  modules: ['@pinia/nuxt'],
  css: ['~/assets/css/main.css'],
  app: {
    baseURL,
    head: {
      title: 'Catalog analytics — Nuxt dashboard',
      htmlAttrs: { lang: 'en' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'A small analytics dashboard built with Nuxt, TypeScript and Pinia on the public dummyjson.com catalog API.'
        },
        { name: 'color-scheme', content: 'light dark' }
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: `${baseURL}favicon.svg` }],
      script: [{ innerHTML: themeBootScript, tagPriority: 'critical' }]
    }
  },
  runtimeConfig: {
    public: {
      // One env var swaps the data source, which is how the error state is
      // demonstrated: point it at a host that does not answer.
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'https://dummyjson.com'
    }
  }
})
