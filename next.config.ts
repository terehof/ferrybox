import type { NextConfig } from 'next'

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
  // Page 1 of a paginated listing lives at the listing's own URL (308).
  redirects: () =>
    Promise.resolve([
      { source: '/blog/page/1', destination: '/blog', permanent: true },
      {
        source: '/blog/category/:category/page/1',
        destination: '/blog/category/:category',
        permanent: true,
      },
    ]),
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
