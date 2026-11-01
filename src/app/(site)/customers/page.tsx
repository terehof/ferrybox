import type { Metadata } from 'next'

import { Section } from '@/components/ui/Section'
import { StoryCard } from '@/features/customers/StoryCard'
import { buildMetadata } from '@/features/seo/metadata'
import { getCustomerStories } from '@/sanity/fetch'

export async function generateMetadata(): Promise<Metadata> {
  const { copy } = await getCustomerStories()
  return buildMetadata({
    title: copy?.heading ?? 'Customer stories',
    description: copy?.intro,
    seo: copy?.seo,
    path: '/customers',
  })
}

export default async function CustomersPage() {
  const { stories, copy } = await getCustomerStories()
  // The query sorts featured stories first, newest first, so the lead story is the first one.
  const [lead, ...rest] = stories

  return (
    <Section reveal={false} className="pt-12 lg:pt-20">
      <header className="mb-12 max-w-2xl">
        <h1 className="text-h1">{copy?.heading ?? 'Customer stories'}</h1>
        {copy?.intro && <p className="mt-6 text-lg text-fg-muted">{copy.intro}</p>}
      </header>
      {lead && <StoryCard story={lead} featured priority />}
      {rest.length > 0 && (
        <ul className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((story) => (
            <li key={story._id}>
              <StoryCard story={story} />
            </li>
          ))}
        </ul>
      )}
    </Section>
  )
}
