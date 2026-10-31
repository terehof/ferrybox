import 'server-only'

import { createClient } from 'next-sanity'

import { env } from '@/lib/env'
import { serverEnv } from '@/lib/env.server'

import { stegaFilter } from './stega'

/**
 * Published content from the live API. Caching is ours (`'use cache'` in fetch.ts), so Sanity is
 * only queried at build and when a publish revalidates a tag – and then the API CDN can still
 * serve the previous version for a while, which would be cached until the next publish.
 */
export const client = createClient({
  projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION,
  useCdn: false,
  perspective: 'published',
  stega: { enabled: false, studioUrl: env.NEXT_PUBLIC_SANITY_STUDIO_URL, filter: stegaFilter },
})

/** Drafts for an editor in draft mode: authenticated, uncached, with stega for click-to-edit. */
export function getDraftClient() {
  const token = serverEnv.SANITY_API_READ_TOKEN
  if (!token) throw new Error('Draft mode needs SANITY_API_READ_TOKEN – see .env.example')
  return client.withConfig({
    token,
    useCdn: false,
    perspective: 'drafts',
    stega: { enabled: true, studioUrl: env.NEXT_PUBLIC_SANITY_STUDIO_URL, filter: stegaFilter },
  })
}
