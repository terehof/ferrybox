import { describe, expect, it } from 'vitest'

import { sortTypes } from './types'

describe('sortTypes', () => {
  it('keeps known types in New, Improved, Fixed order', () => {
    expect(sortTypes(['fixed', 'bogus', 'new'])).toEqual(['new', 'fixed'])
  })
})
