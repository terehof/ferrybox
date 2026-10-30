import { describe, expect, it } from 'vitest'

import { parsePublicEnv } from './env'

describe('parsePublicEnv', () => {
  it('falls back to localhost and no indexing when nothing is set', () => {
    expect(parsePublicEnv({})).toEqual({
      NEXT_PUBLIC_SITE_URL: 'http://localhost:3000',
      ALLOW_INDEXING: false,
    })
  })

  it('strips trailing slashes from the site URL', () => {
    const env = parsePublicEnv({ NEXT_PUBLIC_SITE_URL: 'https://ferrybox.example.com/' })
    expect(env.NEXT_PUBLIC_SITE_URL).toBe('https://ferrybox.example.com')
  })

  it('reads ALLOW_INDEXING as a boolean', () => {
    expect(parsePublicEnv({ ALLOW_INDEXING: 'true' }).ALLOW_INDEXING).toBe(true)
  })

  it('throws a readable error for an invalid URL', () => {
    expect(() => parsePublicEnv({ NEXT_PUBLIC_SITE_URL: 'ferrybox' })).toThrow(
      /NEXT_PUBLIC_SITE_URL/,
    )
  })

  it('rejects anything but true/false for ALLOW_INDEXING', () => {
    expect(() => parsePublicEnv({ ALLOW_INDEXING: 'yes' })).toThrow(/ALLOW_INDEXING/)
  })
})
