import { ChevronDown } from 'lucide-react'

import { cn } from '@/lib/cn'

import type { TocEntry } from './toc'

function TocList({ entries }: { entries: TocEntry[] }) {
  return (
    <ol className="flex flex-col gap-1 border-l border-border text-small">
      {entries.map((entry) => (
        <li key={entry.id}>
          <a
            href={`#${entry.id}`}
            className={cn(
              '-ml-px block border-l-2 border-transparent py-1 pr-2 text-fg-muted transition-colors duration-200 hover:text-fg aria-[current=true]:border-accent aria-[current=true]:font-medium aria-[current=true]:text-fg',
              entry.level === 2 ? 'pl-4' : 'pl-8',
            )}
          >
            {entry.text}
          </a>
        </li>
      ))}
    </ol>
  )
}

/** "On this page": a sticky sidebar on desktop, a collapsible block above the article below lg. */
export function Toc({ entries, variant }: { entries: TocEntry[]; variant: 'sidebar' | 'inline' }) {
  if (variant === 'inline') {
    return (
      <details className="group mb-10 rounded-card border border-border bg-surface lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold [&::-webkit-details-marker]:hidden">
          On this page
          <ChevronDown
            aria-hidden
            className="size-4 text-fg-muted transition-transform duration-200 group-open:rotate-180"
          />
        </summary>
        <nav aria-label="On this page" data-toc className="px-5 pb-5">
          <TocList entries={entries} />
        </nav>
      </details>
    )
  }
  return (
    <nav aria-labelledby="toc-heading" data-toc className="sticky top-24 hidden lg:block">
      <h2 id="toc-heading" className="mb-4 font-sans text-small font-semibold">
        On this page
      </h2>
      <TocList entries={entries} />
    </nav>
  )
}
