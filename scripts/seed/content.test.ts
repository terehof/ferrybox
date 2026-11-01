import { describe, expect, it } from 'vitest'

import { batches } from '../seed'

import { plainText, type RichBlock } from './portable-text'

const docs = batches.flatMap(([, list]) => list)
const ofType = (type: string) => docs.filter((doc) => doc._type === type)
const words = (blocks: unknown) =>
  plainText(blocks as RichBlock[])
    .split(/\s+/)
    .filter(Boolean).length

function collectRefs(value: unknown, refs: string[] = []): string[] {
  if (Array.isArray(value)) value.forEach((item) => collectRefs(item, refs))
  else if (value && typeof value === 'object') {
    const ref = (value as { _ref?: unknown })._ref
    if (typeof ref === 'string') refs.push(ref)
    Object.values(value).forEach((item) => collectRefs(item, refs))
  }
  return refs
}

describe('seed content', () => {
  it('has unique, public document IDs', () => {
    const ids = docs.map((doc) => doc._id)
    expect(new Set(ids).size).toBe(ids.length)
    // A dot makes a document private in Sanity.
    expect(ids.filter((id) => id.includes('.'))).toEqual([])
  })

  it('only references seeded documents', () => {
    const ids = new Set(docs.map((doc) => doc._id))
    expect(collectRefs(docs).filter((ref) => !ids.has(ref))).toEqual([])
  })

  it('has the expected number of documents per type', () => {
    expect(ofType('pricingPlan')).toHaveLength(4)
    expect(ofType('pricingFeature')).toHaveLength(25)
    expect(ofType('integration')).toHaveLength(28)
    expect(ofType('integration').filter((doc) => doc.featured)).toHaveLength(12)
    expect(ofType('customerStory')).toHaveLength(6)
    expect(ofType('testimonial')).toHaveLength(6)
    expect(ofType('post')).toHaveLength(12)
    expect(ofType('changelogEntry')).toHaveLength(10)
    expect(ofType('redirect')).toHaveLength(3)
  })

  it('keeps posts within the length rules', () => {
    for (const post of ofType('post')) {
      const count = words(post.body)
      const full = (post.body as RichBlock[]).filter(
        (block) => 'style' in block && block.style === 'h2',
      )
      if (count > 500) {
        expect([post._id, count >= 900 && count <= 1300]).toEqual([post._id, true])
        expect(full.length).toBeGreaterThanOrEqual(4)
        expect(JSON.stringify(post.body)).toContain('"_type":"callout"')
        expect(JSON.stringify(post.body)).toContain('"listItem"')
      } else {
        expect([post._id, count >= 280 && count <= 400]).toEqual([post._id, true])
      }
      const excerpt = post.excerpt as string
      expect([post._id, excerpt.length >= 120 && excerpt.length <= 200]).toEqual([post._id, true])
    }
    expect(ofType('post').filter((post) => words(post.body) > 500)).toHaveLength(6)
  })

  it('keeps customer stories within the length rules', () => {
    for (const story of ofType('customerStory')) {
      const count = words(story.body)
      const [min, max] = story.featured ? [500, 700] : [250, 300]
      expect([story._id, count >= min && count <= max]).toEqual([story._id, true])
    }
  })

  it('keeps short fields within schema limits', () => {
    for (const doc of ofType('integration')) {
      const length = (doc.shortDescription as string).length
      expect([doc._id, length >= 40 && length <= 120]).toEqual([doc._id, true])
    }
    const stats = JSON.stringify(docs).match(/"_type":"stat","value":"[^"]*"/g) ?? []
    for (const stat of stats)
      expect(stat.split('"value":"')[1]?.slice(0, -1).length).toBeLessThanOrEqual(12)
  })

  it('uses straight apostrophes and en dashes only', () => {
    expect(JSON.stringify(docs)).not.toMatch(/[’‘“”—]/)
  })
})
