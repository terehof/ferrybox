import type { Route } from 'next'
import Link from 'next/link'

import { Section } from '@/components/ui/Section'
import { ROUTES } from '@/sanity/links'
import type { BlogCategory, PostCard as Post } from '@/sanity/types'

import { Pagination } from './PaginationNav'
import { PostCard } from './PostCard'
import { pageCount, pageSlice } from './pagination'

export const BLOG_PATH = '/blog'

function CategoryChips({
  categories,
  current,
}: {
  categories: BlogCategory[]
  current?: string | undefined
}) {
  const chips = [{ slug: '', title: 'All posts' }, ...categories]
  return (
    <nav aria-label="Blog categories" className="mb-10">
      <ul className="flex flex-wrap gap-2">
        {chips.map((chip) => (
          <li key={chip.slug}>
            <Link
              href={(chip.slug ? ROUTES.category(chip.slug) : BLOG_PATH) as Route}
              aria-current={(current ?? '') === chip.slug ? 'page' : undefined}
              className="inline-flex h-9 items-center rounded-full border border-border px-4 text-small font-medium text-fg-muted transition-colors duration-200 hover:border-fg-muted hover:text-fg aria-[current=page]:border-fg aria-[current=page]:bg-fg aria-[current=page]:text-bg"
            >
              {chip.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

interface BlogListingProps {
  heading: string
  intro?: string | null | undefined
  categories: BlogCategory[]
  /** Slug of the category being listed; none on the main index. */
  category?: string
  /** Shown above the grid on page 1 of the index only. */
  featured?: Post | null
  posts: Post[]
  page: number
  /** The listing's page-1 URL; later pages are `<base>/page/n`. */
  base: string
}

/** The index and category pages: header, category chips, optional featured post, grid, pagination. */
export function BlogListing({
  heading,
  intro,
  categories,
  category,
  featured,
  posts,
  page,
  base,
}: BlogListingProps) {
  const visible = pageSlice(posts, page)
  const showFeatured = page === 1 && featured
  return (
    <Section reveal={false} className="pt-12 lg:pt-20">
      <header className="mb-10 max-w-2xl">
        <h1 className="text-h1">{heading}</h1>
        {intro && <p className="mt-6 text-lg text-fg-muted">{intro}</p>}
        {page > 1 && <p className="mt-4 text-small text-fg-muted">Page {page}</p>}
      </header>
      <CategoryChips categories={categories} current={category} />
      {showFeatured && <PostCard post={featured} featured priority />}
      {visible.length > 0 ? (
        <ul className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((post, index) => (
            <li key={post._id}>
              {/* Without a featured card the first cover is the LCP. */}
              <PostCard post={post} priority={!showFeatured && index === 0} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-fg-muted">No posts here yet.</p>
      )}
      <Pagination base={base} page={page} total={pageCount(posts.length)} />
    </Section>
  )
}
