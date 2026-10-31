import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { notFoundMetadata } from '@/components/layout/NotFoundMessage'

import { BLOG_PATH, BlogListing } from '@/features/blog/BlogListing'
import { extraPages, pageHref, parsePage } from '@/features/blog/pagination'
import { buildMetadata } from '@/features/seo/metadata'
import { getBlogIndex } from '@/sanity/fetch'

// Out-of-range pages must be a real 404, so the page number is checked before streaming
// starts – see /[...slug]/page.tsx. `/blog/page/1` is redirected to /blog in next.config.ts.
export const instant = false

export async function generateStaticParams() {
  const { posts } = await getBlogIndex()
  // Cache Components needs at least one param; a lone "2" past the last page renders a 404.
  const pages = extraPages(posts.length)
  return (pages.length ? pages : ['2']).map((page) => ({ page }))
}

async function load(params: PageProps<'/blog/page/[page]'>['params']) {
  const [{ page: segment }, blog] = await Promise.all([params, getBlogIndex()])
  const page = parsePage(segment, blog.posts.length)
  return page ? { page, blog } : null
}

export async function generateMetadata({
  params,
}: PageProps<'/blog/page/[page]'>): Promise<Metadata> {
  const data = await load(params)
  if (!data) return notFoundMetadata
  const heading = data.blog.copy?.heading ?? 'Blog'
  return buildMetadata({
    title: `${heading} – Page ${data.page.toString()}`,
    description: data.blog.copy?.intro,
    path: pageHref(BLOG_PATH, data.page),
  })
}

export default async function BlogPaginatedPage({ params }: PageProps<'/blog/page/[page]'>) {
  const data = await load(params)
  if (!data) notFound()
  const { page, blog } = data
  return (
    <BlogListing
      heading={blog.copy?.heading ?? 'Blog'}
      intro={blog.copy?.intro}
      categories={blog.categories}
      posts={blog.posts}
      page={page}
      base={BLOG_PATH}
    />
  )
}
