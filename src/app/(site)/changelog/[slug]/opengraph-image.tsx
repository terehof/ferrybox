import { CHANGE_TYPES, sortTypes } from '@/features/changelog/types'
import { OgFrame, ogImage, Pill, SEAGLASS, SIGNAL, Title } from '@/features/seo/og'
import { getChangelogEntry, getChangelogSlugs } from '@/sanity/fetch'

export { contentType, size } from '@/features/seo/og'
export const alt = 'Ferrybox changelog entry'

const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

const COLORS = { new: SIGNAL, improved: SEAGLASS, fixed: '#a9b4c2' } as const

// Prerendered per slug, like the page.
export async function generateStaticParams() {
  const slugs = await getChangelogSlugs()
  return slugs.map((slug) => ({ slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const entry = await getChangelogEntry(slug)
  if (!entry)
    return ogImage(
      <OgFrame>
        <Title>Ferrybox changelog</Title>
      </OgFrame>,
    )
  return ogImage(
    <OgFrame footer="Changelog">
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28 }}>
        <span style={{ fontSize: 28, color: '#f7f5f0', marginRight: 8 }}>
          {dateFormat.format(new Date(entry.date))}
        </span>
        {sortTypes(entry.types).map((type) => (
          <Pill key={type} color={COLORS[type]}>
            {CHANGE_TYPES[type]}
          </Pill>
        ))}
      </div>
      <Title>{entry.title}</Title>
    </OgFrame>,
  )
}
