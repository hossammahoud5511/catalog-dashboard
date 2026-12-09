<script setup lang="ts">
import type { CategoryPoint } from '~/types/catalog'

const props = defineProps<{
  points: CategoryPoint[]
  total: number
}>()

const ROW_HEIGHT = 34
const PADDING = 6
const VALUE_SPACE = 46

const wrapper = ref<HTMLElement | null>(null)
const width = ref(320)
let observer: ResizeObserver | null = null

// The chart measures its container instead of stretching a fixed viewBox, so
// the text stays a readable 12px at 360px wide and at 1440px wide.
onMounted(() => {
  if (!wrapper.value) return
  width.value = Math.max(240, Math.floor(wrapper.value.clientWidth))
  observer = new ResizeObserver((entries) => {
    const entry = entries[0]
    if (entry) width.value = Math.max(240, Math.floor(entry.contentRect.width))
  })
  observer.observe(wrapper.value)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
})

const chartWidth = computed(() => width.value)

// Wide enough for the longest category name at 12px, but never more than 45% of
// the panel, so the bars keep most of the space.
const labelWidth = computed(() => {
  const longest = Math.max(...props.points.map((point) => point.label.length), 0)
  const needed = longest * 6.6 + 8
  return Math.round(Math.min(needed, Math.max(96, chartWidth.value * 0.45)))
})
const barSpace = computed(() =>
  Math.max(40, chartWidth.value - labelWidth.value - VALUE_SPACE - PADDING * 2)
)
const maxValue = computed(() => Math.max(1, ...props.points.map((point) => point.value)))
const height = computed(() => Math.max(1, props.points.length) * ROW_HEIGHT + PADDING * 2)

const bars = computed(() =>
  props.points.map((point, index) => {
    const y = PADDING + index * ROW_HEIGHT
    const barWidth = Math.max(4, Math.round((point.value / maxValue.value) * barSpace.value))
    const barX = PADDING + labelWidth.value
    const maxChars = Math.floor(labelWidth.value / 6.6)

    return {
      ...point,
      y,
      barX,
      barWidth,
      barY: y + 7,
      barHeight: ROW_HEIGHT - 16,
      labelX: PADDING,
      valueX: Math.min(barX + barWidth + 8, chartWidth.value - 4),
      label: point.label.length > maxChars ? `${point.label.slice(0, maxChars - 1)}…` : point.label
    }
  })
)

const summary = computed(() => {
  if (props.points.length === 0) return 'No products to chart.'
  const top = props.points[0]
  return `Bar chart of products per category. The largest group is ${top?.label} with ${top?.value} products, out of ${props.total} shown.`
})
</script>

<template>
  <section class="card panel chart-panel" aria-labelledby="chart-title">
    <header class="panel-header">
      <div>
        <h2 id="chart-title">Products by category</h2>
        <p class="panel-subtitle">
          The category filter is ignored here so you can still compare; search, price and stock
          filters apply.
        </p>
      </div>
    </header>

    <div ref="wrapper" class="chart-body">
      <svg
        v-if="bars.length"
        :width="chartWidth"
        :height="height"
        :viewBox="`0 0 ${chartWidth} ${height}`"
        role="img"
        :aria-label="summary"
      >
        <g v-for="bar in bars" :key="bar.label">
          <text :x="bar.labelX" :y="bar.y + ROW_HEIGHT / 2" class="chart-label" dominant-baseline="middle">
            {{ bar.label }}
          </text>
          <rect
            :x="bar.barX"
            :y="bar.barY"
            :width="bar.barWidth"
            :height="bar.barHeight"
            rx="4"
            class="chart-bar"
            :class="{ highlighted: bar.highlight }"
          >
            <title>{{ bar.label }}: {{ bar.value }} products</title>
          </rect>
          <text
            :x="bar.valueX"
            :y="bar.y + ROW_HEIGHT / 2"
            class="chart-value"
            dominant-baseline="middle"
          >
            {{ bar.value }}
          </text>
        </g>
      </svg>

      <p v-else class="chart-empty">No products to chart with these filters.</p>
    </div>
  </section>
</template>
