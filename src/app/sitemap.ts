import type { MetadataRoute } from 'next'

import { BLOG_PATH } from '@/features/blog/BlogListing'
import { extraPages, pageHref } from '@/features/blog/pagination'
import { CHANGELOG_PATH } from '@/features/changelog/types'
import { absoluteUrl } from '@/features/seo/schema'
import { getBlogCategorySlugs, getBlogIndex, getSitemap } from '@/sanity/fetch'
import { ROUTES } from '@/sanity/links'

interface Doc {
  slug: string | null
  _updatedAt: string
}

/** The latest `_updatedAt` among the documents a listing shows (ISO strings sort by time). */
const newest = (docs: Doc[], fallback?: string | null) =>
  [...docs.map((doc) => doc._updatedAt), ...(fallback ? [fallback] : [])].sort().at(-1)

const entry = (path: string, lastModified?: string): MetadataRoute.Sitemap[number] => ({
  url: absoluteUrl(path),
  ...(lastModified && { lastModified }),
})

// One sitemap: the site is far below 50k URLs. No priority/changefreq – Google ignores them.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [data, blog, categoryCounts] = await Promise.all([
    getSitemap(),
    getBlogIndex(),
    getBlogCategorySlugs(),
  ])
  const docs = (items: Doc[], route: (slug: string) => string) =>
    items.flatMap((doc) => (doc.slug ? [entry(route(doc.slug), doc._updatedAt)] : []))

  const home = data.pages.find((page) => page.slug === data.homeSlug)
  const pages = data.pages.filter((page) => page.slug !== data.homeSlug)
  const postsUpdated = newest(data.posts, data.listingsUpdatedAt)
  const blogPages = extraPages(blog.posts.length).map((page) =>
    entry(pageHref(BLOG_PATH, Number(page)), postsUpdated),
  )
  const categoryPages = categoryCounts.flatMap(({ slug, count }) =>
    slug
      ? [
          entry(ROUTES.category(slug), postsUpdated),
          ...extraPages(count).map((page) =>
            entry(pageHref(ROUTES.category(slug), Number(page)), postsUpdated),
          ),
        ]
      : [],
  )

  return [
    entry('/', home?._updatedAt),
    ...docs(pages, ROUTES.page),
    entry('/customers', newest(data.stories, data.listingsUpdatedAt)),
    ...docs(data.stories, ROUTES.customerStory),
    entry('/integrations', newest(data.integrations, data.listingsUpdatedAt)),
    ...docs(data.integrations, ROUTES.integration),
    entry(BLOG_PATH, postsUpdated),
    ...blogPages,
    ...categoryPages,
    ...docs(data.posts, ROUTES.post),
    entry(CHANGELOG_PATH, newest(data.changelog, data.listingsUpdatedAt)),
    ...docs(data.changelog, ROUTES.changelogEntry),
    entry('/book-a-demo', data.listingsUpdatedAt ?? undefined),
  ]
}
