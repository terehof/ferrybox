import { describe, expect, it } from 'vitest'

import { cn } from './cn'

describe('cn', () => {
  it('keeps a custom font size next to a semantic text colour', () => {
    expect(cn('text-h1 text-fg')).toBe('text-h1 text-fg')
  })

  it('lets a later font size override an earlier one', () => {
    expect(cn('text-h2', 'text-h3')).toBe('text-h3')
  })

  it('lets a later colour override an earlier one', () => {
    expect(cn('text-fg', 'text-fg-muted')).toBe('text-fg-muted')
  })

  it('drops falsy values', () => {
    expect(cn('px-4', false, undefined, 'py-2')).toBe('px-4 py-2')
  })
})
