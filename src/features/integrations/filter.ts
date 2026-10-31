/*
 * The directory filter lives in the URL (`?category=&q=`) and works on server-rendered cards:
 * every card is in the HTML with `data-category` and `data-search`, and `applyFilter` toggles
 * `hidden` on them. The same function runs twice: inline before first paint (so a shared
 * filtered link never flashes the full list) and from the client island on every URL change.
 * That's why it and `normalize` are self-contained – they're inlined with Function#toString.
 */

export const CATEGORY_PARAM = 'category'
export const QUERY_PARAM = 'q'
export const SEARCH_DEBOUNCE_MS = 150

/** Case- and diacritic-insensitive form used on both sides of the match. */
export function normalize(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim()
}

/**
 * Applies `search` (a location.search string) to the directory DOM and returns the number of
 * visible cards. Unknown categories fall back to All. Marked-up hooks:
 * - `[data-int-card]` cards with `data-category` and `data-search` (already normalised)
 * - `[data-int-chip]` category links with `data-category` ('' for All) and `data-title`
 * - `[data-int-search]` the search input, `[data-int-count]` the live result count
 * - `[data-int-empty]` the empty state, `[data-int-empty-q]` the term inside it
 */
export function applyFilter(search: string, norm: (text: string) => string): number {
  const params = new URLSearchParams(search)
  const q = (params.get('q') ?? '').trim()
  const words = norm(q).split(' ').filter(Boolean)
  const chips = Array.from(document.querySelectorAll<HTMLElement>('[data-int-chip]'))
  let category = params.get('category') ?? ''
  let active = chips.find((chip) => chip.dataset.category === category)
  if (!active) {
    category = ''
    active = chips.find((chip) => chip.dataset.category === '')
  }

  let count = 0
  document.querySelectorAll<HTMLElement>('[data-int-card]').forEach((card) => {
    const text = card.dataset.search ?? ''
    const match =
      (!category || card.dataset.category === category) &&
      words.every((word) => text.includes(word))
    card.hidden = !match
    if (match) count++
  })

  chips.forEach((chip) => {
    if (chip === active) chip.setAttribute('aria-current', 'true')
    else chip.removeAttribute('aria-current')
  })

  const input = document.querySelector<HTMLInputElement>('[data-int-search]')
  if (input && input !== document.activeElement && input.value !== q) input.value = q

  const label = `${String(count)} integration${count === 1 ? '' : 's'}`
  const where = category && active ? ` in ${active.dataset.title ?? ''}` : ''
  const counter = document.querySelector('[data-int-count]')
  if (counter) counter.textContent = label + where

  const empty = document.querySelector<HTMLElement>('[data-int-empty]')
  if (empty) empty.hidden = count > 0
  const term = document.querySelector('[data-int-empty-q]')
  if (term) term.textContent = q
  return count
}

/** Inline, right after the directory markup: filters before the browser paints it. */
export function filterScript() {
  return `(${applyFilter.toString()})(location.search,${normalize.toString()})`
}

/** The URL for a filter state; empty values are dropped so "All" is the bare listing. */
export function filterHref(pathname: string, category: string, q: string) {
  const params = new URLSearchParams()
  if (category) params.set(CATEGORY_PARAM, category)
  if (q.trim()) params.set(QUERY_PARAM, q.trim())
  const query = params.toString()
  return query ? `${pathname}?${query}` : pathname
}
