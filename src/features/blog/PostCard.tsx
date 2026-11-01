import type { Route } from 'next'
import Link from 'next/link'

import { SanityImage } from '@/components/ui/SanityImage'
import { cn } from '@/lib/cn'
import { ROUTES } from '@/sanity/links'
import type { PostCard as Post } from '@/sanity/types'

import { AuthorAvatar, PostDate } from './PostMeta'

export function PostCard({
  post,
  headingLevel = 'h2',
  featured = false,
  priority = false,
}: {
  post: Post
  headingLevel?: 'h2' | 'h3'
  /** The large card on top of the index: cover and text side by side from `lg`. */
  featured?: boolean
  /** The card's cover is the LCP image. */
  priority?: boolean
}) {
  const Heading = headingLevel
  const category = post.categories[0]
  return (
    <article
      className={cn(
        'group relative flex h-full flex-col overflow-hidden rounded-card border border-border bg-surface transition-colors duration-200 hover:border-fg-muted',
        featured && 'lg:grid lg:grid-cols-[1.2fr_1fr]',
      )}
    >
      <SanityImage
        image={{ ...post.coverImage, decorative: true }}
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
        className={cn('flex flex-1 flex-col gap-3 p-6', featured && 'lg:justify-center lg:p-10')}
      >
        {category && (
          // Above the card's stretched link so the category stays its own target.
          <Link
            href={ROUTES.category(category.slug) as Route}
            className="relative z-10 self-start text-small font-medium text-accent hover:underline"
          >
            {category.title}
          </Link>
        )}
        <Heading
          className={cn('font-sans font-semibold text-balance', featured ? 'text-h3' : 'text-lg')}
        >
          <Link
            href={ROUTES.post(post.slug) as Route}
            className="after:absolute after:inset-0 after:rounded-card"
          >
            {post.title}
          </Link>
        </Heading>
        <p className={cn('text-small text-fg-muted', featured && 'lg:text-body')}>{post.excerpt}</p>
        <div className="mt-auto flex items-center gap-3 pt-3 text-small text-fg-muted">
          <AuthorAvatar author={post.author} className="size-8" />
          <p>
            <span className="font-medium text-fg">{post.author.name}</span>
            <br />
            <PostDate post={post} />
          </p>
        </div>
      </div>
    </article>
  )
}
