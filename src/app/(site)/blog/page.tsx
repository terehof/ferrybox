import type { Metadata } from 'next'

import { BLOG_PATH, BlogListing } from '@/features/blog/BlogListing'
import { buildMetadata } from '@/features/seo/metadata'
import { getBlogIndex } from '@/sanity/fetch'

export async function generateMetadata(): Promise<Metadata> {
  const { copy } = await getBlogIndex()
  return buildMetadata({
    title: copy?.heading ?? 'Blog',
    description: copy?.intro,
    seo: copy?.seo,
    path: BLOG_PATH,
  })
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
