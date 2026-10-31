import 'server-only'

import { cacheLife, cacheTag } from 'next/cache'
import { draftMode } from 'next/headers'

import { client, getDraftClient } from './client'
import {
  BOOK_DEMO_QUERY,
  BLOG_CATEGORY_QUERY,
  CHANGELOG_ENTRY_QUERY,
  CHANGELOG_QUERY,
  CHANGELOG_SLUGS_QUERY,
  BLOG_CATEGORY_SLUGS_QUERY,
  BLOG_INDEX_QUERY,
  CUSTOMER_STORIES_QUERY,
  CUSTOMER_STORY_QUERY,
  CUSTOMER_STORY_SLUGS_QUERY,
  INTEGRATION_QUERY,
  INTEGRATION_SLUGS_QUERY,
  INTEGRATIONS_QUERY,
  PAGE_QUERY,
  PAGE_SLUGS_QUERY,
  POST_QUERY,
  POST_SLUGS_QUERY,
  PRICING_QUERY,
  SETTINGS_QUERY,
  SITEMAP_QUERY,
} from './queries'

// One cached function per data need. Each is tagged per the revalidation map in
// docs/02-sitemap-and-rendering.md and kept until a publish revalidates its tags.
//
// Draft mode branches inside them: `draftMode()` is the one request API allowed in
// `'use cache'`. While prerendering it reads false, so visitors keep static pages; for an
// editor with the draft cookie Next re-runs the function on every request and stores
// nothing, and `sanity()` swaps in the drafts client (token, no CDN, stega).

async function sanity() {
  const { isEnabled } = await draftMode()
  return isEnabled ? getDraftClient() : client
}

export async function getSettings() {
  'use cache'
  cacheTag('settings')
  cacheLife('max')
  const settings = await (await sanity()).fetch(SETTINGS_QUERY)
  if (!settings) throw new Error('siteSettings is missing – run `pnpm seed`')
  return settings
}

/** Blocks that read other documents add those documents' tags to the page. */
const BLOCK_TAGS: Partial<Record<string, string[]>> = {
  logoCloud: ['customers'],
  customerStoriesGrid: ['customers'],
  // The quote's company is a customer story.
  testimonialBlock: ['testimonials', 'customers'],
  integrationsShowcase: ['integrations'],
  pricingTable: ['pricing'],
  pricingCalculator: ['pricing'],
  comparisonTable: ['pricing'],
}

/** `pages` lets a slug change elsewhere refresh every page's dereferenced links. */
export async function getPage(slug: string) {
  'use cache'
  cacheTag(`page:${slug}`, 'pages')
  cacheLife('max')
  const page = await (await sanity()).fetch(PAGE_QUERY, { slug })
  const tags = new Set(page?.pageBuilder.flatMap((block) => BLOCK_TAGS[block._type] ?? []))
  if (tags.size) cacheTag(...tags)
  return page
}

export async function getPageSlugs() {
  'use cache'
  cacheTag('sitemap')
  cacheLife('max')
  return (await sanity()).fetch(PAGE_SLUGS_QUERY)
}

/** Plans and comparison rows, shared by the three pricing blocks. */
export async function getPricing() {
  'use cache'
  cacheTag('pricing')
  cacheLife('max')
  return (await sanity()).fetch(PRICING_QUERY)
}

/** The directory: every integration, the categories for the chips and the listing copy. */
export async function getIntegrations() {
  'use cache'
  cacheTag('integrations', 'listings')
  cacheLife('max')
  return (await sanity()).fetch(INTEGRATIONS_QUERY)
}

/** One integration plus related ones from its category, so it also listens to `integrations`. */
export async function getIntegration(slug: string) {
  'use cache'
  cacheTag(`integration:${slug}`, 'integrations')
  cacheLife('max')
  return (await sanity()).fetch(INTEGRATION_QUERY, { slug })
}

export async function getIntegrationSlugs() {
  'use cache'
  cacheTag('integrations', 'sitemap')
  cacheLife('max')
  return (await sanity()).fetch(INTEGRATION_SLUGS_QUERY)
}

/** Book a demo copy and its quote (the quote's company is a customer story). */
export async function getBookDemo() {
  'use cache'
  cacheTag('listings', 'testimonials', 'customers')
  cacheLife('max')
  return (await sanity()).fetch(BOOK_DEMO_QUERY)
}

/** Every story for the index (featured first, newest next) and the listing copy. */
export async function getCustomerStories() {
  'use cache'
  cacheTag('customers', 'listings')
  cacheLife('max')
  return (await sanity()).fetch(CUSTOMER_STORIES_QUERY)
}

/** One story plus two others for "More stories", so it also listens to `customers`. */
export async function getCustomerStory(slug: string) {
  'use cache'
  cacheTag(`customer:${slug}`, 'customers')
  cacheLife('max')
  return (await sanity()).fetch(CUSTOMER_STORY_QUERY, { slug })
}

export async function getCustomerStorySlugs() {
  'use cache'
  cacheTag('customers', 'sitemap')
  cacheLife('max')
  return (await sanity()).fetch(CUSTOMER_STORY_SLUGS_QUERY)
}

/** The blog index: categories for the chips, the featured post and every other post as cards. */
export async function getBlogIndex() {
  'use cache'
  cacheTag('posts', 'listings')
  cacheLife('max')
  return (await sanity()).fetch(BLOG_INDEX_QUERY)
}

/** One category's posts. Category edits revalidate `posts` too, per the revalidation map. */
export async function getBlogCategory(slug: string) {
  'use cache'
  cacheTag('posts', `category:${slug}`)
  cacheLife('max')
  return (await sanity()).fetch(BLOG_CATEGORY_QUERY, { slug })
}

export async function getBlogCategorySlugs() {
  'use cache'
  cacheTag('posts', 'sitemap')
  cacheLife('max')
  return (await sanity()).fetch(BLOG_CATEGORY_SLUGS_QUERY)
}

/** One post plus related-post candidates, so it also listens to `posts`. */
export async function getPost(slug: string) {
  'use cache'
  cacheTag(`post:${slug}`, 'posts')
  cacheLife('max')
  return (await sanity()).fetch(POST_QUERY, { slug })
}

export async function getPostSlugs() {
  'use cache'
  cacheTag('posts', 'sitemap')
  cacheLife('max')
  return (await sanity()).fetch(POST_SLUGS_QUERY)
}

/** Every changelog entry with its body, newest first, plus the listing copy. Also feeds the RSS. */
export async function getChangelog() {
  'use cache'
  cacheTag('changelog', 'listings')
  cacheLife('max')
  return (await sanity()).fetch(CHANGELOG_QUERY)
}

/** One entry plus its neighbours. Any entry change can move the neighbours, so one tag covers it. */
export async function getChangelogEntry(slug: string) {
  'use cache'
  cacheTag('changelog')
  cacheLife('max')
  return (await sanity()).fetch(CHANGELOG_ENTRY_QUERY, { slug })
}

export async function getChangelogSlugs() {
  'use cache'
  cacheTag('changelog', 'sitemap')
  cacheLife('max')
  return (await sanity()).fetch(CHANGELOG_SLUGS_QUERY)
}

/** Every indexable URL's document and its last change. Each linkable type's publish emits `sitemap`. */
export async function getSitemap() {
  'use cache'
  cacheTag('sitemap', 'listings')
  cacheLife('max')
  return (await sanity()).fetch(SITEMAP_QUERY)
}
