# Catalog analytics dashboard

A small admin dashboard that reads a live product catalog and lets you search, filter, sort and
page through it. The numbers on top (products shown, inventory value, average price, average
rating) are recalculated for whatever is currently selected, and a bar chart shows how the
products split across categories.

It is a Nuxt + TypeScript + Pinia app with no UI kit and no chart library. Data comes from
[dummyjson.com](https://dummyjson.com), a public test API that needs no key.

![Desktop, light theme](docs/screenshots/desktop-light.png)

## What it does

- **Stat cards** - products shown, inventory value (price × stock), average price, average rating.
  All four follow the active filters, so the page always describes what you are looking at.
- **Filters** - free text search over product name and brand, a category dropdown, a stock filter
  (in stock / low stock / out of stock) and a maximum price slider.
- **Table** - sortable columns (product, category, price, stock, rating), 10/25/50 rows per page,
  and a pager that always shows the current window of pages.
- **Chart** - products per category, top five categories plus "Other". Hand-rolled SVG.
- **States** - loading skeletons on first load, an error card with a retry button when the API
  cannot be reached, and an empty state with a "clear filters" shortcut when nothing matches.
- **Dark mode** - toggle in the header, saved in `localStorage`, and the first visit follows the
  operating system setting. The theme is applied before the first paint, so there is no flash.
- **Responsive** - works from 360px up. Below 720px the table turns into one card per row, with
  the column name next to each value.

| Dark | Mobile |
| --- | --- |
| ![Dark theme](docs/screenshots/desktop-dark.png) | ![Mobile](docs/screenshots/mobile.png) |

| Empty state | Error state |
| --- | --- |
| ![Empty state](docs/screenshots/empty-state.png) | ![Error state](docs/screenshots/error-state.png) |

## Stack

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | Nuxt 4 (Vue 3, static generate) | Same stack as my other work; `nuxt generate` gives plain files for GitHub Pages |
| Language | TypeScript | The API rows are checked and mapped once, so components never guess |
| State | Pinia | One store holds the products, the request state and the filter/sort/page choices |
| Styling | Plain CSS with custom properties | No build plugin, no UI kit; dark mode is a single attribute on `<html>` |
| Data | dummyjson.com `/products` | Public, no key, ~194 rows with category, price, stock and rating |
| Deploy | GitHub Actions → GitHub Pages | Push to `main`, the site rebuilds itself |

## Run it

Node 22 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
npm run generate   # static build into .output/public
npm run preview    # serve the built output locally
npm run typecheck  # vue-tsc, no output means no type errors
```

## Deploy it to GitHub Pages

1. Create a repository and upload the project files (or `git push`).
2. In the repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Push to `main`. `.github/workflows/deploy.yml` runs `npm install` and `npm run generate`, then
   publishes `.output/public`.

The workflow sets `NUXT_APP_BASE_URL` to `/<repository-name>/` from `github.event.repository.name`,
so the base path matches whatever you call the repo. Locally the app runs at `/`.

To point the dashboard at a different API, set `NUXT_PUBLIC_API_BASE` (for example
`NUXT_PUBLIC_API_BASE=https://dummyjson.invalid npm run generate` reproduces the error state).

## Project structure

```
app/
  pages/index.vue        the only page: decides which state to show and wires the store to components
  layouts/default.vue    header (refresh + theme toggle), page shell, footer
  components/
    StatCard.vue         one number with a label and a hint
    FilterBar.vue        search, category, stock, max price, result count, clear button
    DataTable.vue        sortable table, pagination, mobile card layout, empty state
    ChartPanel.vue       SVG bar chart that measures its container
    EmptyState.vue       "nothing matches" message with a clear-filters button
    ErrorState.vue       error message and retry button
    ThemeToggle.vue      light/dark switch
    SkeletonBlock.vue    one grey shimmer block
    DashboardSkeleton.vue the whole page while the first request is in flight
  stores/catalog.ts      Pinia store: data, request state, filters, sort, page, actions
  services/catalog.ts    typed fetch of the API, timeout constant, row → Product mapping
  utils/catalog.ts       pure functions: filter, sort, paginate, stats, chart data
  utils/format.ts        Intl formatters for money, numbers, categories, stock labels
  composables/useTheme.ts shared theme ref, localStorage, prefers-color-scheme
  types/catalog.ts       Product, LoadStatus, SortKey, CatalogFilters, ...
public/favicon.svg
.github/workflows/deploy.yml
```

## Decisions

**The store owns the filters, not the components.** Search text, category, stock, price ceiling,
sort column, direction, page and page size all live in one Pinia store next to the data. Every
component that needs a derived list asks the store, so the table, the stat cards and the chart can
never disagree about what is being shown. Changing a filter also resets the page to 1 in the same
action, which is the kind of bug you get for free when that logic is spread over components.

**Derived data lives in getters, never in state.** `filteredItems`, `sortedItems`, `pageOfItems`,
`stats` and `categoryBreakdown` are all computed from state. Nothing is stored twice, so nothing
can go stale after a filter change.

**The maths is in pure functions.** `utils/catalog.ts` has no Vue and no store in it: `filterProducts`,
`sortProducts`, `paginate`, `computeStats`, `buildCategoryBreakdown` take data and return data. The
store getters are one line each, and those functions can be unit tested without mounting anything.

**The fetch runs in the browser.** The page is statically generated, so it ships the loading
skeleton and loads the data on mount. That keeps the build independent of a third-party API and
makes the error state real rather than something that only exists at build time.

**The chart ignores the category filter.** It compares categories, so filtering to one category
would leave a single bar and tell you nothing. It does respect search, price and stock, and the
selected category is drawn at full opacity. The caption says so.

**The chart is hand-written SVG that measures its container.** Six bars do not justify a chart
library. A `ResizeObserver` reports the panel width, the component computes bar widths from it and
renders pixel-sized SVG, so labels stay 12px at 360px wide and at 1440px wide instead of scaling
with a fixed `viewBox`.

**Dark mode is CSS variables on one attribute.** `data-theme` on `<html>` swaps about twenty custom
properties. A tiny inline script in `nuxt.config.ts` sets that attribute before the first paint
using `localStorage`, falling back to `prefers-color-scheme`, so there is no white flash and no
per-component theme code.

**Mobile: the table stays a table.** Under 720px CSS hides the header row and turns each `<tr>` into
a card, with each `<td>` showing its column name from a `data-label` attribute. The markup stays
semantic and screen readers still get a real table on desktop.

**The API rows are normalised once.** `services/catalog.ts` checks every field and fills a default,
so `Product` has no optional fields and no component needs a guard for a missing brand.

## Known limits

- All 194 products are fetched in one request and filtered in memory. That is the right call at this
  size; a real catalog would filter, sort and paginate on the server.
- Search is a plain case-insensitive substring match, not fuzzy or tokenised.
- The chart groups everything after the top five categories into "Other".
- The error state replaces the whole dashboard. With cached data it would be better to keep the last
  good table and show the error as a banner.
- No automated tests yet; the checks in this project were done by hand in a browser at 1440, 768,
  390 and 360 pixels wide, in both themes, with the network blocked to exercise the error state.
