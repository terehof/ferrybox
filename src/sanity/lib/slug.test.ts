import { describe, expect, it } from 'vitest'

import { checkSlug, slugify } from './slug'

describe('slugify', () => {
  it('lowercases and dashes', () => {
    expect(slugify('Client Approvals, Without the Chase!')).toBe(
      'client-approvals-without-the-chase',
    )
  })

  it('spells out ampersands and strips accents', () => {
    expect(slugify('Parcel & Piñe')).toBe('parcel-and-pine')
  })

  it('drops slashes unless the slug is nested', () => {
    expect(slugify('Legal/Privacy')).toBe('legal-privacy')
    expect(slugify('/Legal/Privacy/', { nested: true })).toBe('legal/privacy')
  })

  it('caps the length at 96', () => {
    expect(slugify('a'.repeat(200))).toHaveLength(96)
  })
})

describe('checkSlug', () => {
  it('accepts valid slugs', () => {
    expect(checkSlug('client-approvals')).toBe(true)
    expect(checkSlug('legal/privacy', { nested: true })).toBe(true)
  })

  it('rejects uppercase and edge slashes', () => {
    expect(checkSlug('Pricing')).toMatch(/lowercase/)
    expect(checkSlug('/pricing', { nested: true })).toMatch(/slash/)
    expect(checkSlug('legal/', { nested: true })).toMatch(/slash/)
  })

  it('rejects nested paths where they are not allowed', () => {
    expect(checkSlug('legal/privacy')).toMatch(/No slashes/)
  })

  it('rejects double dashes', () => {
    expect(checkSlug('a--b')).toMatch(/single dashes/)
  })
})
