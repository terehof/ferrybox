// Path-based pagination: page 1 lives at the base path, page n at `<base>/page/n`.
// `/page/1` is redirected to the base path in next.config.ts.

export const POSTS_PER_PAGE = 9

export const pageCount = (total: number) => Math.max(1, Math.ceil(total / POSTS_PER_PAGE))

export const pageHref = (base: string, page: number) =>
  page <= 1 ? base : `${base}/page/${page.toString()}`

/**
 * The page number from a `[page]` segment, or null when the segment is not a canonical page
 * of this listing (`01`, `1.5`, `abc`, `1` – which has its own URL – or past the last page).
 */
export function parsePage(segment: string, total: number): number | null {
  if (!/^[1-9]\d*$/.test(segment)) return null
  const page = Number(segment)
  return page >= 2 && page <= pageCount(total) ? page : null
}

export function pageSlice<T>(items: readonly T[], page: number): T[] {
  const start = (page - 1) * POSTS_PER_PAGE
  return items.slice(start, start + POSTS_PER_PAGE)
}

/** Static params for pages 2…n; page 1 is the listing route itself. */
export const extraPages = (total: number) =>
  Array.from({ length: pageCount(total) - 1 }, (_, index) => (index + 2).toString())
