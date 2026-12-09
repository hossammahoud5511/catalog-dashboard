const money = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2
})

const compactMoney = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1
})

const plain = new Intl.NumberFormat('en-US')

export function formatCurrency(value: number): string {
  return money.format(value)
}

/**
 * $1.2M instead of $1,234,567.89, for stat cards where the exact cents do not
 * matter. Small amounts keep their cents: compact notation renders 0 as "$0"
 * in the browser and "$0.0" in Node, and a number that changes with the
 * renderer would break hydration.
 */
export function formatCompactCurrency(value: number): string {
  return Math.abs(value) < 1000 ? money.format(value) : compactMoney.format(value)
}

export function formatNumber(value: number): string {
  return plain.format(value)
}

export function formatRating(value: number): string {
  return value.toFixed(2)
}

/** 'home-decoration' -> 'Home decoration' */
export function formatCategory(slug: string): string {
  if (!slug) return 'All categories'
  const words = slug.replace(/-/g, ' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}

export function stockLabel(stock: number): string {
  if (stock === 0) return 'out of stock'
  if (stock < 20) return 'low stock'
  return 'in stock'
}
