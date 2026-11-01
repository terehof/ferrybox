import type { Route } from 'next'
import Link from 'next/link'

import { cn } from '@/lib/cn'

import { pageHref } from './pagination'

const ITEM =
  'inline-flex h-10 min-w-10 items-center justify-center rounded-control border px-3 text-small font-medium transition-colors duration-200'
const IDLE = 'border-border text-fg-muted hover:border-fg-muted hover:text-fg'

export function Pagination({ base, page, total }: { base: string; page: number; total: number }) {
  if (total < 2) return null
  const href = (n: number) => pageHref(base, n) as Route
  const pages = Array.from({ length: total }, (_, index) => index + 1)
  return (
    <nav aria-label="Pagination" className="mt-12">
      <ul className="flex flex-wrap items-center justify-center gap-2">
        <li>
          {page > 1 ? (
            <Link href={href(page - 1)} rel="prev" className={cn(ITEM, IDLE)}>
              Previous
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className={cn(ITEM, 'border-border text-fg-muted opacity-50')}
            >
              Previous
            </span>
          )}
        </li>
        {pages.map((n) => (
          <li key={n}>
            <Link
              href={href(n)}
              aria-current={n === page ? 'page' : undefined}
              aria-label={`Page ${n.toString()}`}
              className={cn(ITEM, n === page ? 'border-fg bg-fg text-bg' : IDLE)}
            >
              {n}
            </Link>
          </li>
        ))}
        <li>
          {page < total ? (
            <Link href={href(page + 1)} rel="next" className={cn(ITEM, IDLE)}>
              Next
            </Link>
          ) : (
            <span
              aria-disabled="true"
              className={cn(ITEM, 'border-border text-fg-muted opacity-50')}
            >
              Next
            </span>
          )}
        </li>
      </ul>
    </nav>
  )
}
