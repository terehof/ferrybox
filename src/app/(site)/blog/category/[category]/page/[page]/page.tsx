import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { notFoundMetadata } from '@/components/layout/NotFoundMessage'

import { BlogListing } from '@/features/blog/BlogListing'
import { extraPages, pageHref, parsePage } from '@/features/blog/pagination'
import { buildMetadata } from '@/features/seo/metadata'
import { getBlogCategory, getBlogCategorySlugs } from '@/sanity/fetch'
import { ROUTES } from '@/sanity/links'

// Out-of-range pages must be a real 404 – see /blog/page/[page]/page.tsx.
export const instant = false

export async function generateStaticParams() {
  const categories = await getBlogCategorySlugs()
  const params = categories.flatMap(({ slug, count }) =>
    extraPages(count).map((page) => ({ category: slug, page })),
  )
  // Cache Components needs at least one param; while no category has a second page, a
  // placeholder past the last page renders a 404.
  return params.length ? params : [{ category: categories[0]?.slug ?? 'none', page: '2' }]
}

async function load(params: PageProps<'/blog/category/[category]/page/[page]'>['params']) {
  const { category: slug, page: segment } = await params
  const data = await getBlogCategory(slug)
  const page = data.category ? parsePage(segment, data.posts.length) : null
  return data.category && page ? { ...data, category: data.category, slug, page } : null
}

export async function generateMetadata({
  params,
}: PageProps<'/blog/category/[category]/page/[page]'>): Promise<Metadata> {
  const data = await load(params)
  if (!data) return notFoundMetadata
  return buildMetadata({
    title: `${data.category.title} – Blog – Page ${data.page.toString()}`,
    description: data.category.description,
    path: pageHref(ROUTES.category(data.slug), data.page),
  })
}

export default async function BlogCategoryPaginatedPage({
  params,
}: PageProps<'/blog/category/[category]/page/[page]'>) {
  const data = await load(params)
  if (!data) notFound()
  return (
    <BlogListing
      heading={data.category.title}
      intro={data.category.description}
      categories={data.categories}
      category={data.slug}
      posts={data.posts}
      page={data.page}
      base={ROUTES.category(data.slug)}
    />
  )
}
