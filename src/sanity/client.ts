import 'server-only'

import { createClient } from 'next-sanity'

import { env } from '@/lib/env'

/** Published content through the CDN. Caching is ours (`'use cache'` in fetch.ts), not the client's. */
export const client = createClient({
  projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION,
  useCdn: true,
  perspective: 'published',
})
