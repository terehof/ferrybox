import type { Route } from 'next'
import Link from 'next/link'

import { RichText } from '@/components/portable-text/RichText'
import { Badge } from '@/components/ui/Badge'
import { SanityImage } from '@/components/ui/SanityImage'
import { cn } from '@/lib/cn'
import { ROUTES } from '@/sanity/links'
import type { ChangelogEntry as Entry } from '@/sanity/types'

import { CHANGE_TYPES, sortTypes, type ChangeType } from './types'

const BADGE_TONES = {
  new: 'accent',
  improved: 'success',
  fixed: 'neutral',
} as const satisfies Record<ChangeType, string>

const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

export const formatEntryDate = (date: string) => dateFormat.format(new Date(date))

interface ChangelogEntryProps {
  entry: Entry
  /** On the permalink the title is the page's h1 and doesn't link to itself. */
  permalink?: boolean
  priority?: boolean
}

/** Date rail on the left from `md`, content on the right; stacked on phones. */
export function ChangelogEntry({
  entry,
  permalink = false,
  priority = false,
}: ChangelogEntryProps) {
  const Heading = permalink ? 'h1' : 'h3'
  return (
    <article className="grid gap-4 md:grid-cols-[10rem_1fr] md:gap-10">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 md:flex-col md:items-start md:pt-1">
        <time dateTime={entry.date} className="font-mono text-small text-fg-muted">
          {formatEntryDate(entry.date)}
        </time>
        <ul className="flex flex-wrap gap-2" aria-label="Change type">
          {sortTypes(entry.types).map((type) => (
            <li key={type}>
              <Badge tone={BADGE_TONES[type]}>{CHANGE_TYPES[type]}</Badge>
            </li>
          ))}
        </ul>
      </div>
      <div className="max-w-[68ch] min-w-0">
        <Heading className={cn('text-balance', permalink ? 'text-h1' : 'text-h3')}>
          {permalink ? (
            entry.title
          ) : (
            <Link
              href={ROUTES.changelogEntry(entry.slug) as Route}
              className="hover:text-accent hover:underline hover:underline-offset-4"
            >
              {entry.title}
            </Link>
          )}
        </Heading>
        <SanityImage
          image={entry.image}
          sizes="(min-width: 1024px) 680px, 100vw"
          priority={priority}
          className="mt-6 w-full rounded-media border border-border"
        />
        <RichText value={entry.body} className="mt-5 text-fg-muted" />
      </div>
    </article>
  )
}
