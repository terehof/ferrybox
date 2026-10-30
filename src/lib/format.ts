const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const usdWhole = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

/** Formats integer cents as USD: 123456 → "$1,234.56". Whole dollars drop the cents when `whole`. */
export function formatUsd(cents: number, { whole = false } = {}) {
  const dollars = cents / 100
  return whole && Number.isInteger(dollars) ? usdWhole.format(dollars) : usd.format(dollars)
}
