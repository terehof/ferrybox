import { describe, expect, it } from 'vitest'

import { LINKABLE_TYPES } from './schemaTypes/objects/link'
import { hrefFor, isExternal, resolveHref } from './links'

describe('resolveHref', () => {
  it('resolves each link type', () => {
    expect(
      resolveHref({ type: 'internal', internal: { _type: 'post', slug: 'scope-creep' } }),
    ).toBe('/blog/scope-creep')
    expect(resolveHref({ type: 'internal', internal: { _type: 'page', slug: 'home' } })).toBe('/')
    expect(
      resolveHref({ type: 'internal', internal: { _type: 'page', slug: 'legal/terms' } }),
    ).toBe('/legal/terms')
    expect(resolveHref({ type: 'path', path: '/pricing#free' })).toBe('/pricing#free')
    expect(resolveHref({ type: 'external', external: 'https://x.dev' })).toBe('https://x.dev')
    expect(resolveHref({ type: 'anchor', anchor: 'faq' })).toBe('#faq')
  })

  it('returns undefined for broken links', () => {
    expect(resolveHref(null)).toBeUndefined()
    expect(resolveHref({ type: 'internal', internal: null })).toBeUndefined()
    expect(
      resolveHref({ type: 'internal', internal: { _type: 'page', slug: null } }),
    ).toBeUndefined()
  })

  it('has a route for every linkable type', () => {
    for (const type of LINKABLE_TYPES) expect(hrefFor(type, 'x')).toBeDefined()
  })
})

describe('isExternal', () => {
  it('detects absolute URLs', () => {
    expect(isExternal('https://github.com')).toBe(true)
    expect(isExternal('mailto:a@b.c')).toBe(true)
    expect(isExternal('/pricing')).toBe(false)
  })
})
