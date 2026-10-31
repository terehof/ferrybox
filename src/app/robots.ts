import type { MetadataRoute } from 'next'

import { indexingAllowed } from '@/features/seo/metadata'
import { absoluteUrl } from '@/features/seo/schema'

// Production with ALLOW_INDEXING=true is crawlable; previews and local builds disallow all.
export default function robots(): MetadataRoute.Robots {
  if (!indexingAllowed()) return { rules: { userAgent: '*', disallow: '/' } }
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/studio', '/api/'] },
    sitemap: absoluteUrl('/sitemap.xml'),
  }
}
