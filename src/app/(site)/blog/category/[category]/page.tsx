import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { notFoundMetadata } from '@/components/layout/NotFoundMessage'

import { BlogListing } from '@/features/blog/BlogListing'
import { buildMetadata } from '@/features/seo/metadata'
import { getBlogCategory, getBlogCategorySlugs } from '@/sanity/fetch'
import { ROUTES } from '@/sanity/links'

// Unknown categories must be a real 404 – see /[...slug]/page.tsx.
export const instant = false

export async function generateStaticParams() {
  const categories = await getBlogCategorySlugs()
  return categories.map(({ slug }) => ({ category: slug }))
}

export async function generateMetadata({
  params,
}: PageProps<'/blog/category/[category]'>): Promise<Metadata> {
  const { category: slug } = await params
  const { category } = await getBlogCategory(slug)
  if (!category) return notFoundMetadata
  return buildMetadata({
    title: `${category.title} – Blog`,
    description: category.description,
    path: ROUTES.category(slug),
  })
}

export default async function BlogCategoryPage({ params }: PageProps<'/blog/category/[category]'>) {
  const { category: slug } = await params
  const { category, categories, posts } = await getBlogCategory(slug)
  if (!category) notFound()
  return (
    <BlogListing
      heading={category.title}
      intro={category.description}
      categories={categories}
      category={slug}
      posts={posts}
      page={1}
      base={ROUTES.category(slug)}
    />
  )
}
