import { createClient } from '@sanity/client'
import type { NextConfig } from 'next'

type Redirect = Awaited<ReturnType<NonNullable<NextConfig['redirects']>>>[number]

/**
 * Redirects editors manage in Sanity (`redirect` documents), compiled in at build: static and
 * free at runtime. Publishing one fires the Vercel deploy hook (/api/revalidate), so a change
 * is live about a minute later.
 */
async function sanityRedirects(): Promise<Redirect[]> {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
  if (!projectId) return []
  const client = createClient({
    projectId,
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? 'production',
    apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION ?? '2026-10-01',
    useCdn: true,
    perspective: 'published',
  })
  const docs = await client.fetch<
    { source: string | null; destination: string | null; permanent: boolean | null }[]
  >(
    `*[_type == "redirect" && defined(source) && defined(destination)]{source, destination, permanent}`,
  )
  return docs.flatMap(({ source, destination, permanent }) =>
    source && destination && source !== destination
      ? [{ source, destination, permanent: permanent !== false }]
      : [],
  )
}

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  typedRoutes: true,
  // Only the production deployment may be indexed, and only with ALLOW_INDEXING=true.
  // Preview and local builds always send noindex.
  headers: () =>
    Promise.resolve(
      process.env.ALLOW_INDEXING === 'true' && process.env.VERCEL_ENV === 'production'
        ? []
        : [{ source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }],
    ),
  redirects: async () => [
    // Page 1 of a paginated listing lives at the listing's own URL (308).
    { source: '/blog/page/1', destination: '/blog', permanent: true },
    {
      source: '/blog/category/:category/page/1',
      destination: '/blog/category/:category',
      permanent: true,
    },
    // Fixed aliases that editors shouldn't be able to break.
    { source: '/demo', destination: '/book-a-demo', permanent: true },
    { source: '/feed', destination: '/changelog/rss.xml', permanent: true },
    ...(await sanityRedirects()),
  ],
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
}

export default nextConfig
