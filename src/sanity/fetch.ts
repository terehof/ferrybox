import 'server-only'

import { cacheLife, cacheTag } from 'next/cache'

import { client } from './client'
import { PAGE_QUERY, PAGE_SLUGS_QUERY, PRICING_QUERY, SETTINGS_QUERY } from './queries'

// One cached function per data need. Each is tagged per the revalidation map in
// docs/02-sitemap-and-rendering.md and kept until a publish revalidates its tags.
// Draft mode (task 16) will branch before these and fetch uncached drafts instead.

export async function getSettings() {
  'use cache'
  cacheTag('settings')
  cacheLife('max')
  const settings = await client.fetch(SETTINGS_QUERY)
  if (!settings) throw new Error('siteSettings is missing – run `pnpm seed`')
  return settings
}

/** Blocks that read other documents add those documents' tags to the page. */
const BLOCK_TAGS: Partial<Record<string, string>> = {
  logoCloud: 'customers',
  customerStoriesGrid: 'customers',
  testimonialBlock: 'testimonials',
  integrationsShowcase: 'integrations',
  pricingTable: 'pricing',
  pricingCalculator: 'pricing',
  comparisonTable: 'pricing',
}

export async function getPage(slug: string) {
  'use cache'
  cacheTag(`page:${slug}`)
  cacheLife('max')
  const page = await client.fetch(PAGE_QUERY, { slug })
  const tags = new Set(page?.pageBuilder.map((block) => BLOCK_TAGS[block._type]))
  tags.delete(undefined)
  if (tags.size) cacheTag(...(tags as Set<string>))
  return page
}

export async function getPageSlugs() {
  'use cache'
  cacheTag('sitemap')
  cacheLife('max')
  return client.fetch(PAGE_SLUGS_QUERY)
}

/** Plans and comparison rows, shared by the three pricing blocks. */
export async function getPricing() {
  'use cache'
  cacheTag('pricing')
  cacheLife('max')
  return client.fetch(PRICING_QUERY)
}
