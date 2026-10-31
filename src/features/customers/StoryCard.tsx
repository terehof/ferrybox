import type { Route } from 'next'
import Link from 'next/link'

import { SanityImage } from '@/components/ui/SanityImage'
import { cn } from '@/lib/cn'
import { ROUTES } from '@/sanity/links'
import type { StoryCard as Story } from '@/sanity/types'

/** Logos are monochrome SVGs drawn in black, so dark mode inverts them. */
export function StoryLogo({ story, className }: { story: Story; className?: string }) {
  return (
    <SanityImage
      image={{ ...story.logo, decorative: true }}
      sizes="160px"
      className={cn('w-auto self-start dark:invert', className)}
    />
  )
}

export function StoryCard({
  story,
  headingLevel = 'h2',
  featured = false,
  priority = false,
}: {
  story: Story
  headingLevel?: 'h2' | 'h3'
  /** The large card on top of the index: cover and text side by side from `lg`. */
  featured?: boolean
  /** The card's cover is the LCP image. */
  priority?: boolean
}) {
  const Heading = headingLevel
  return (
    <article
      className={cn(
        'group relative flex h-full flex-col overflow-hidden rounded-card border border-border bg-surface transition-colors duration-150 hover:border-fg-muted',
        featured && 'lg:grid lg:grid-cols-[1.2fr_1fr]',
      )}
    >
      <SanityImage
        image={{ ...story.coverImage, decorative: true }}
        sizes={
          featured
            ? '(min-width: 1024px) 55vw, 100vw'
            : '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw'
        }
        aspect={16 / 9}
        priority={priority}
        className={cn('aspect-video w-full object-cover', featured && 'lg:aspect-auto lg:h-full')}
      />
      <div
        className={cn('flex flex-1 flex-col gap-5 p-6', featured && 'lg:justify-center lg:p-10')}
      >
        <StoryLogo story={story} className="h-6" />
        <p className="flex flex-col gap-1">
          <span
            className={cn(
              'font-display font-semibold text-accent tabular-nums',
              featured ? 'text-h1' : 'text-h2',
            )}
          >
            {story.headlineStat.value}
          </span>
          <span className="text-small text-fg-muted">{story.headlineStat.label}</span>
        </p>
        <Heading className={cn('font-sans font-semibold', featured ? 'text-h3' : 'text-body')}>
          <Link
            href={ROUTES.customerStory(story.slug) as Route}
            className="after:absolute after:inset-0 after:rounded-card"
          >
            {story.title}
          </Link>
        </Heading>
        <p className="mt-auto text-small text-fg-muted">
          {story.industry}
          {story.teamSize && ` · ${story.teamSize}`}
        </p>
      </div>
    </article>
  )
}
