import type { Route } from 'next'
import Link from 'next/link'

import { SanityImage } from '@/components/ui/SanityImage'
import { cn } from '@/lib/cn'
import type { BlockOf } from '@/sanity/types'

import { BlockSection } from './BlockSection'

export function LogoCloud({ block }: { block: BlockOf<'logoCloud'> }) {
  const stories = block.stories ?? []
  if (!stories.length) return null
  return (
    <BlockSection block={block} className={cn(block.compact && 'py-12')}>
      {block.heading && (
        <h2 className="mx-auto max-w-2xl text-center font-sans text-body font-medium text-fg-muted">
          {block.heading}
        </h2>
      )}
      <ul
        className={cn(
          'flex flex-wrap items-center justify-center gap-x-12 gap-y-8',
          block.heading && 'mt-10',
        )}
      >
        {stories.map((story) => (
          <li key={story._id}>
            <Link
              href={`/customers/${story.slug}` as Route}
              className="block rounded-control p-1 text-fg-muted opacity-80 grayscale transition duration-200 hover:opacity-100 hover:grayscale-0"
            >
              <SanityImage
                image={{ ...story.logo, alt: `${story.companyName} customer story` }}
                sizes="160px"
                className="h-8 w-auto dark:invert"
              />
            </Link>
          </li>
        ))}
      </ul>
    </BlockSection>
  )
}
