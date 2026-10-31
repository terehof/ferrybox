import type { Metadata } from 'next'

import { BLOG_PATH, BlogListing } from '@/features/blog/BlogListing'
import { getBlogIndex } from '@/sanity/fetch'

export async function generateMetadata(): Promise<Metadata> {
  const { copy } = await getBlogIndex()
  const description = copy?.seo?.description ?? copy?.intro
  return {
    title: copy?.seo?.title ?? `${copy?.heading ?? 'Blog'} – Ferrybox`,
    ...(description && { description }),
    alternates: { canonical: BLOG_PATH },
  }
}

export default async function BlogPage() {
  const { categories, featured, posts, copy } = await getBlogIndex()
  return (
    <BlogListing
      heading={copy?.heading ?? 'Blog'}
      intro={copy?.intro}
      categories={categories}
      featured={featured}
      posts={posts}
      page={1}
      base={BLOG_PATH}
    />
  )
}
