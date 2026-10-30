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
