import { SanityImage } from '@/components/ui/SanityImage'
import { cn } from '@/lib/cn'
import type { PostCard } from '@/sanity/types'

const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

export const formatPostDate = (iso: string) => dateFormat.format(new Date(iso))

export const readingTimeLabel = (minutes: number) => `${Math.max(1, minutes).toString()} min read`

/** Date and reading time, e.g. "Oct 14, 2026 · 5 min read". */
export function PostDate({ post }: { post: Pick<PostCard, 'publishedAt' | 'readingTime'> }) {
  return (
    <>
      <time dateTime={post.publishedAt}>{formatPostDate(post.publishedAt)}</time>
      <span aria-hidden> · </span>
      {readingTimeLabel(post.readingTime)}
    </>
  )
}

export function AuthorAvatar({
  author,
  className,
}: {
  author: Pick<PostCard['author'], 'avatar'>
  className?: string
}) {
  return (
    <SanityImage
      image={author.avatar && { ...author.avatar, decorative: true }}
      sizes="48px"
      aspect={1}
      className={cn('shrink-0 rounded-full bg-border object-cover', className)}
    />
  )
}
