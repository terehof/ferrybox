'use client'
// Client: wires the search box, category chips and empty state to the URL. It never renders
// the cards – `applyFilter` toggles them in place – so filtering costs no React work.

import { Search } from 'lucide-react'
import { usePathname, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useRef, type MouseEvent, type ReactNode } from 'react'

import { applyFilter, CATEGORY_PARAM, filterHref, normalize, SEARCH_DEBOUNCE_MS } from './filter'

const ASK_PHRASE = 'ask us about it'

const apply = () => applyFilter(window.location.search, normalize)

/**
 * Re-applies the filter when the URL changes from outside the controls: Back/Forward, or a
 * link to the bare listing. Isolated in its own Suspense boundary because useSearchParams
 * opts its subtree out of prerendering, and the controls must stay in the static HTML.
 */
function UrlSync() {
  const params = useSearchParams().toString()
  useEffect(() => {
    apply()
  }, [params])
  return null
}

/** Renders `text` with `phrase` (if present) as a link. */
function withLink(text: string, phrase: string, href: string): ReactNode {
  const index = text.indexOf(phrase)
  if (index < 0) return text
  return (
    <>
      {text.slice(0, index)}
      <a href={href} className="text-accent underline underline-offset-2">
        {phrase}
      </a>
      {text.slice(index + phrase.length)}
    </>
  )
}

interface Props {
  categories: { slug: string; title: string }[]
  total: number
  /** Empty-state copy; `{q}` marks the search term. */
  emptyText: string
  askHref: string
  children: ReactNode
}

export function IntegrationsFilter({ categories, total, emptyText, askHref, children }: Props) {
  const pathname = usePathname()
  const input = useRef<HTMLInputElement>(null)
  const timer = useRef<number>(undefined)
  const chips = [{ slug: '', title: 'All' }, ...categories]

  useEffect(
    () => () => {
      window.clearTimeout(timer.current)
    },
    [],
  )

  const currentCategory = () =>
    new URLSearchParams(window.location.search).get(CATEGORY_PARAM) ?? ''

  function go(href: string, mode: 'push' | 'replace') {
    window.clearTimeout(timer.current)
    if (mode === 'push') window.history.pushState(window.history.state, '', href)
    else window.history.replaceState(window.history.state, '', href)
    apply()
  }

  function onChip(event: MouseEvent<HTMLAnchorElement>, slug: string) {
    // Let new-tab and download clicks through; the link works on its own.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return
    event.preventDefault()
    go(filterHref(pathname, slug, input.current?.value ?? ''), 'push')
  }

  function onSearch(value: string) {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      go(filterHref(pathname, currentCategory(), value), 'replace')
    }, SEARCH_DEBOUNCE_MS)
  }

  function clear() {
    if (input.current) input.current.value = ''
    go(pathname, 'push')
    input.current?.focus()
  }

  const hasTerm = emptyText.includes('{q}')
  const [before = '', after = ''] = emptyText.split('{q}')

  return (
    <>
      <Suspense fallback={null}>
        <UrlSync />
      </Suspense>
      <div className="flex flex-col gap-5">
        <div className="relative max-w-md">
          <label htmlFor="integrations-search" className="sr-only">
            Search integrations
          </label>
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-fg-muted"
            strokeWidth={2}
          />
          <input
            ref={input}
            id="integrations-search"
            type="search"
            data-int-search
            placeholder="Search integrations"
            autoComplete="off"
            spellCheck={false}
            defaultValue=""
            onChange={(event) => {
              onSearch(event.target.value)
            }}
            onKeyDown={(event) => {
              if (event.key !== 'Escape' || !event.currentTarget.value) return
              event.preventDefault()
              event.currentTarget.value = ''
              go(filterHref(pathname, currentCategory(), ''), 'replace')
            }}
            className="h-11 w-full rounded-control border border-border bg-surface pr-4 pl-10 text-fg placeholder:text-fg-muted focus-visible:outline-offset-0 [&::-webkit-search-cancel-button]:hidden"
          />
        </div>
        <nav aria-label="Integration categories">
          <ul className="flex flex-wrap gap-2">
            {chips.map((chip) => (
              <li key={chip.slug}>
                <a
                  href={filterHref(pathname, chip.slug, '')}
                  data-int-chip
                  data-category={chip.slug}
                  data-title={chip.title}
                  aria-current={chip.slug ? undefined : 'true'}
                  // The inline filter script moves aria-current before hydration.
                  suppressHydrationWarning
                  onClick={(event) => {
                    onChip(event, chip.slug)
                  }}
                  className="inline-flex h-9 items-center rounded-full border border-border px-4 text-small font-medium text-fg-muted transition-colors duration-200 hover:border-fg-muted hover:text-fg aria-[current=true]:border-fg aria-[current=true]:bg-fg aria-[current=true]:text-bg"
                >
                  {chip.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <p
          data-int-count
          aria-live="polite"
          suppressHydrationWarning
          className="text-small text-fg-muted"
        >
          {`${String(total)} integrations`}
        </p>
      </div>
      <div className="mt-8">{children}</div>
      <div
        data-int-empty
        hidden
        suppressHydrationWarning
        className="rounded-card border border-dashed border-border px-6 py-12 text-center"
      >
        <p className="mx-auto max-w-md text-fg-muted">
          {withLink(before, ASK_PHRASE, askHref)}
          {/* A placeholder text node, so the script's text is a hydration text diff, not a new node. */}
          {hasTerm && (
            <span data-int-empty-q suppressHydrationWarning>
              {' '}
            </span>
          )}
          {withLink(after, ASK_PHRASE, askHref)}
        </p>
        <button
          type="button"
          onClick={clear}
          className="mt-5 text-small font-medium text-accent underline underline-offset-2"
        >
          Clear filters
        </button>
      </div>
    </>
  )
}
