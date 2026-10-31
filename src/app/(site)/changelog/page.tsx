import { Rss } from 'lucide-react'
import type { Metadata } from 'next'

import { buttonVariants } from '@/components/ui/button-variants'
import { Section } from '@/components/ui/Section'
import { ChangelogEntry } from '@/features/changelog/ChangelogEntry'
import { groupByMonth } from '@/features/changelog/group'
import { CHANGELOG_PATH, RSS_PATH } from '@/features/changelog/types'
import { getChangelog } from '@/sanity/fetch'

const FALLBACK_HEADING = 'Changelog'

export async function generateMetadata(): Promise<Metadata> {
  const { copy } = await getChangelog()
  const description = copy?.seo?.description ?? copy?.intro
  return {
    title: copy?.seo?.title ?? `${copy?.heading ?? FALLBACK_HEADING} – Ferrybox`,
    ...(description && { description }),
    alternates: {
      canonical: CHANGELOG_PATH,
      types: { 'application/rss+xml': [{ url: RSS_PATH, title: 'Ferrybox changelog' }] },
    },
  }
}

export default async function ChangelogPage() {
  const { entries, copy } = await getChangelog()
  const months = groupByMonth(entries)

  return (
    <Section className="pt-12 lg:pt-20">
      <header className="mb-14 flex flex-col items-start gap-6 border-b border-border pb-10 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-h1">{copy?.heading ?? FALLBACK_HEADING}</h1>
          {copy?.intro && <p className="mt-6 text-lg text-fg-muted">{copy.intro}</p>}
        </div>
        {/* A plain <a>: the feed is XML, so there's nothing for the router to prefetch. */}
        <a href={RSS_PATH} className={buttonVariants({ variant: 'secondary' })}>
          <Rss aria-hidden className="size-4" />
          Subscribe via RSS
        </a>
      </header>

      <div className="flex flex-col gap-16">
        {months.map((month, monthIndex) => (
          <section key={month.key} aria-labelledby={`month-${month.key}`}>
            <h2
              id={`month-${month.key}`}
              className="mb-8 font-sans text-small font-semibold tracking-wide text-fg-muted uppercase"
            >
              {month.label}
            </h2>
            <ol className="flex flex-col gap-14">
              {month.entries.map((entry, index) => (
                <li key={entry._id}>
                  <ChangelogEntry entry={entry} priority={monthIndex === 0 && index === 0} />
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </Section>
  )
}
