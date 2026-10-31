import { describe, expect, it } from 'vitest'

import { parsePublicEnv } from './env'

const required = { NEXT_PUBLIC_SANITY_PROJECT_ID: 'abc123' }

describe('parsePublicEnv', () => {
  it('fills defaults when only the required vars are set', () => {
    expect(parsePublicEnv(required)).toEqual({
      NEXT_PUBLIC_SITE_URL: 'http://localhost:3000',
      ALLOW_INDEXING: false,
      NEXT_PUBLIC_SANITY_PROJECT_ID: 'abc123',
      NEXT_PUBLIC_SANITY_DATASET: 'production',
      NEXT_PUBLIC_SANITY_API_VERSION: '2026-10-01',
      NEXT_PUBLIC_SANITY_STUDIO_URL: '/studio',
      NEXT_PUBLIC_TURNSTILE_SITE_KEY: '1x00000000000000000000AA',
    })
  })

  it('uses the Turnstile site key when set', () => {
    const env = parsePublicEnv({ ...required, NEXT_PUBLIC_TURNSTILE_SITE_KEY: '0x4AAAA' })
    expect(env.NEXT_PUBLIC_TURNSTILE_SITE_KEY).toBe('0x4AAAA')
  })

  it('requires a Sanity project ID', () => {
    expect(() => parsePublicEnv({})).toThrow(/NEXT_PUBLIC_SANITY_PROJECT_ID/)
  })

  it('rejects a malformed Sanity project ID', () => {
    expect(() => parsePublicEnv({ NEXT_PUBLIC_SANITY_PROJECT_ID: 'My Project' })).toThrow(
      /lowercase letters and digits/,
    )
  })

  it('strips trailing slashes from the site URL', () => {
    const env = parsePublicEnv({
      ...required,
      NEXT_PUBLIC_SITE_URL: 'https://ferrybox.example.com/',
    })
    expect(env.NEXT_PUBLIC_SITE_URL).toBe('https://ferrybox.example.com')
  })

  it('reads ALLOW_INDEXING as a boolean', () => {
    expect(parsePublicEnv({ ...required, ALLOW_INDEXING: 'true' }).ALLOW_INDEXING).toBe(true)
  })

  it('throws a readable error for an invalid URL', () => {
    expect(() => parsePublicEnv({ ...required, NEXT_PUBLIC_SITE_URL: 'ferrybox' })).toThrow(
      /NEXT_PUBLIC_SITE_URL/,
    )
  })

  it('rejects anything but true/false for ALLOW_INDEXING', () => {
    expect(() => parsePublicEnv({ ...required, ALLOW_INDEXING: 'yes' })).toThrow(/ALLOW_INDEXING/)
  })

  it('rejects an API version that is not a date', () => {
    expect(() => parsePublicEnv({ ...required, NEXT_PUBLIC_SANITY_API_VERSION: 'v2026' })).toThrow(
      /NEXT_PUBLIC_SANITY_API_VERSION/,
    )
  })
})
