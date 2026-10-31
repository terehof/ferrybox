import { StoryCard } from '@/features/customers/StoryCard'
import type { BlockOf } from '@/sanity/types'

import { BlockSection } from './BlockSection'

export function CustomerStoriesGrid({ block }: { block: BlockOf<'customerStoriesGrid'> }) {
  const stories = block.stories ?? []
  if (!stories.length) return null
  return (
    <BlockSection block={block}>
      {block.heading && <h2 className="mb-12 max-w-2xl text-h2">{block.heading}</h2>}
      <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {stories.map((story) => (
          <li key={story._id}>
            <StoryCard story={story} headingLevel="h3" />
          </li>
        ))}
      </ul>
    </BlockSection>
  )
}
