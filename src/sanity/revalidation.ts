import { z } from 'zod'

// The revalidation map from docs/02-sitemap-and-rendering.md: which cache tags a published
// document invalidates. Pure, so the webhook route stays thin and this stays unit-tested.

/** What the Sanity webhook sends, per the projection in docs/06-forms-and-integrations.md. */
export const webhookDocumentSchema = z.object({
  _type: z.string().min(1),
  _id: z.string().min(1),
  slug: z.string().nullish(),
  oldSlug: z.string().nullish(),
})

export type WebhookDocument = z.infer<typeof webhookDocumentSchema>

/**
 * Internal links are dereferenced to the target's slug in settings, pages, posts, stories,
 * integrations, changelog bodies, pricing and listing CTAs. A slug change revalidates all of
 * them so no page keeps linking to the old URL. Rare, and revalidation is lazy, so it's cheap.
 */
const LINK_TAGS = [
  'settings',
  'pages',
  'pricing',
  'posts',
  'customers',
  'integrations',
  'changelog',
  'listings',
]
const LINKABLE_TYPES = new Set(['page', 'post', 'customerStory', 'integration', 'changelogEntry'])

type Rule = 'redeploy' | ((slugTag: (prefix: string) => string[]) => string[])

/** Every document type in the schema, enforced by revalidation.test.ts. */
export const REVALIDATION_MAP: Record<string, Rule> = {
  page: (slug) => [...slug('page'), 'sitemap'],
  siteSettings: () => ['settings'],
  listingSettings: () => ['listings'],
  post: (slug) => [...slug('post'), 'posts', 'sitemap'],
  author: () => ['posts'],
  category: (slug) => [...slug('category'), 'posts', 'sitemap'],
  // Story pages list the integrations used and the plan.
  integration: (slug) => [...slug('integration'), 'integrations', 'customers', 'sitemap'],
  integrationCategory: () => ['integrations'],
  // `page:home` for the logo cloud and featured stories; `customers` also reaches any page
  // with a story block or a testimonial (its company is a story).
  customerStory: (slug) => [...slug('customer'), 'customers', 'page:home', 'sitemap'],
  changelogEntry: () => ['changelog', 'sitemap'],
  // Integration cards and story pages show the plan name.
  pricingPlan: () => ['pricing', 'integrations', 'customers'],
  pricingFeature: () => ['pricing'],
  testimonial: () => ['testimonials'],
  // Redirects are compiled into next.config.ts at build, so they need a new deployment.
  redirect: 'redeploy',
}

export type RevalidationPlan =
  | { action: 'revalidate'; tags: string[] }
  | { action: 'redeploy' }
  | { action: 'ignore'; reason: string }

export function tagsForDocument(doc: WebhookDocument): RevalidationPlan {
  const rule = REVALIDATION_MAP[doc._type]
  if (!rule) return { action: 'ignore', reason: `No revalidation rule for type "${doc._type}"` }
  if (rule === 'redeploy') return { action: 'redeploy' }

  // Old and new slug, so a renamed document's old URL stops serving the cached page.
  const slugs = [...new Set([doc.slug, doc.oldSlug].filter((slug): slug is string => !!slug))]
  const tags = rule((prefix) => slugs.map((slug) => `${prefix}:${slug}`))

  const slugChanged = !!doc.slug && !!doc.oldSlug && doc.slug !== doc.oldSlug
  if (slugChanged && LINKABLE_TYPES.has(doc._type)) tags.push(...LINK_TAGS)

  return { action: 'revalidate', tags: [...new Set(tags)] }
}
