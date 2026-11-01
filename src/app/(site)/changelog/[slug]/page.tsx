import { ArrowLeft, ArrowRight } from 'lucide-react'
import type { Metadata, Route } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { notFoundMetadata } from '@/components/layout/NotFoundMessage'

import { Section } from '@/components/ui/Section'
import { ChangelogEntry } from '@/features/changelog/ChangelogEntry'
import { CHANGELOG_PATH, RSS_PATH } from '@/features/changelog/types'
import { buildMetadata } from '@/features/seo/metadata'
import { JsonLd } from '@/features/seo/JsonLd'
import { changelogPostingJsonLd } from '@/features/seo/schema'
import { getChangelogEntry, getChangelogSlugs } from '@/sanity/fetch'
import { ROUTES } from '@/sanity/links'

// Unknown slugs must be a real 404 – see /[...slug]/page.tsx.
export const instant = false

export async function generateStaticParams() {
  const slugs = await getChangelogSlugs()
  return slugs.map((slug) => ({ slug }))
}

export async function generateMetadata({
  params,
}: PageProps<'/changelog/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const entry = await getChangelogEntry(slug)
  if (!entry) return notFoundMetadata
  return buildMetadata({
    title: `${entry.title} – Changelog`,
    description: entry.summary,
    path: ROUTES.changelogEntry(slug),
    types: { 'application/rss+xml': [{ url: RSS_PATH, title: 'Ferrybox changelog' }] },
    article: { publishedTime: entry.date, modifiedTime: entry._updatedAt },
    ownImage: true,
  })
}

const NAV_LINK =
  'group flex flex-col gap-1 rounded-card border border-border p-5 transition-colors duration-200 hover:border-fg-muted'

export default async function ChangelogEntryPage({ params }: PageProps<'/changelog/[slug]'>) {
  const { slug } = await params
  const entry = await getChangelogEntry(slug)
  if (!entry) notFound()
  const { newer, older } = entry

  return (
    <Section reveal={false} className="pt-8 lg:pt-12">
      <JsonLd data={changelogPostingJsonLd(entry, ROUTES.changelogEntry(slug))} />
      <Link
        href={CHANGELOG_PATH}
        className="mb-10 inline-flex items-center gap-2 text-small font-medium text-fg-muted hover:text-fg"
      >
        <ArrowLeft aria-hidden className="size-4" />
        All updates
      </Link>

      <ChangelogEntry entry={entry} permalink priority />

      {(newer ?? older) && (
        <nav
          aria-label="More updates"
          className="mt-16 grid gap-4 border-t border-border pt-10 sm:grid-cols-2"
        >
          {older && (
            <Link href={ROUTES.changelogEntry(older.slug) as Route} rel="prev" className={NAV_LINK}>
              <span className="inline-flex items-center gap-1.5 text-small text-fg-muted">
                <ArrowLeft aria-hidden className="size-4" />
                Previous update
              </span>
              <span className="font-medium text-balance group-hover:text-accent">
                {older.title}
              </span>
            </Link>
          )}
          {newer && (
            <Link
              href={ROUTES.changelogEntry(newer.slug) as Route}
              rel="next"
              className={`${NAV_LINK} sm:col-start-2 sm:items-end sm:text-right`}
            >
              <span className="inline-flex items-center gap-1.5 text-small text-fg-muted">
                Next update
                <ArrowRight aria-hidden className="size-4" />
              </span>
              <span className="font-medium text-balance group-hover:text-accent">
                {newer.title}
              </span>
            </Link>
          )}
        </nav>
      )}
    </Section>
  )
}
