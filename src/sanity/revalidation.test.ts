import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { REVALIDATION_MAP, tagsForDocument, type WebhookDocument } from './revalidation'
import { documentTypes } from './schemaTypes/documents'
import { LINKABLE_TYPES } from './schemaTypes/objects/link'

const doc = (_type: string, slug?: string, oldSlug?: string): WebhookDocument => ({
  _type,
  _id: `${_type}-1`,
  slug,
  oldSlug,
})

const tags = (document: WebhookDocument) => {
  const plan = tagsForDocument(document)
  if (plan.action !== 'revalidate') throw new Error(`Expected revalidate, got ${plan.action}`)
  return plan.tags
}

/** A tag with its slug replaced by `*`, so `page:home` and `page:pricing` compare equal. */
const shape = (tag: string) => tag.replace(/:.*/, ':*')

describe('REVALIDATION_MAP', () => {
  it('has an entry for every document type in the schema', () => {
    const schemaTypes = documentTypes.map((type) => type.name).sort()
    expect(Object.keys(REVALIDATION_MAP).sort()).toEqual(schemaTypes)
  })

  it('matches the cache tags the data functions actually use', () => {
    const source = readFileSync(new URL('./fetch.ts', import.meta.url), 'utf8')
    const used = new Set(
      [...source.matchAll(/'([a-z]+)'|`([a-z]+):\$\{/g)]
        .map(([, literal, prefix]) => (prefix ? `${prefix}:*` : String(literal)))
        .filter((tag) => tag !== 'max' && tag !== 'server-only' && tag !== 'use cache'),
    )
    const emitted = new Set(
      Object.keys(REVALIDATION_MAP).flatMap((type) => {
        const plan = tagsForDocument(doc(type, 'a', 'b'))
        return plan.action === 'revalidate' ? plan.tags.map(shape) : []
      }),
    )
    // Every tag in the code can be revalidated, and the map emits no tag nothing listens to.
    expect([...used].filter((tag) => !emitted.has(tag))).toEqual([])
    expect([...emitted].filter((tag) => !used.has(tag))).toEqual([])
  })
})

describe('tagsForDocument', () => {
  it('maps a page to its own tag and the sitemap', () => {
    expect(tags(doc('page', 'pricing'))).toEqual(['page:pricing', 'sitemap'])
  })

  it('revalidates the home page when a customer story changes', () => {
    expect(tags(doc('customerStory', 'northwind'))).toEqual([
      'customer:northwind',
      'customers',
      'page:home',
      'sitemap',
    ])
  })

  it('maps shared documents to the lists that show them', () => {
    expect(tags(doc('siteSettings'))).toEqual(['settings'])
    expect(tags(doc('listingSettings'))).toEqual(['listings'])
    expect(tags(doc('author', 'ana'))).toEqual(['posts'])
    expect(tags(doc('testimonial'))).toEqual(['testimonials'])
    expect(tags(doc('pricingFeature'))).toEqual(['pricing'])
    expect(tags(doc('pricingPlan', 'pro'))).toEqual(['pricing', 'integrations', 'customers'])
    expect(tags(doc('integrationCategory', 'crm'))).toEqual(['integrations'])
    expect(tags(doc('category', 'guides'))).toEqual(['category:guides', 'posts', 'sitemap'])
  })

  it('revalidates the old and the new slug after a rename', () => {
    expect(tags(doc('post', 'new-title', 'old-title'))).toEqual(
      expect.arrayContaining(['post:new-title', 'post:old-title', 'posts', 'sitemap']),
    )
    expect(tags(doc('integration', 'slack-v2', 'slack'))).toEqual(
      expect.arrayContaining(['integration:slack-v2', 'integration:slack', 'integrations']),
    )
  })

  it('refreshes every dereferenced link when a linkable document is renamed', () => {
    for (const type of LINKABLE_TYPES) {
      expect(tags(doc(type, 'new', 'old'))).toEqual(
        expect.arrayContaining(['settings', 'pages', 'posts', 'pricing', 'listings']),
      )
    }
    // An edit that keeps the slug only touches the document's own tags.
    expect(tags(doc('post', 'same', 'same'))).toEqual(['post:same', 'posts', 'sitemap'])
    // Categories aren't link targets.
    expect(tags(doc('category', 'new', 'old'))).not.toContain('settings')
  })

  it('handles a document without a slug', () => {
    expect(tags(doc('page'))).toEqual(['sitemap'])
    expect(tags({ ...doc('post', 'first'), oldSlug: null })).toEqual([
      'post:first',
      'posts',
      'sitemap',
    ])
  })

  it('redeploys for redirects and ignores unknown types', () => {
    expect(tagsForDocument(doc('redirect'))).toEqual({ action: 'redeploy' })
    expect(tagsForDocument(doc('sanity.imageAsset'))).toMatchObject({ action: 'ignore' })
  })
})
