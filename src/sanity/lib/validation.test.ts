import type { PortableTextBlock } from 'sanity'
import { describe, expect, it } from 'vitest'

import { findSkippedHeading, lengthBetween } from './validation'

const block = (style: string) =>
  ({ _type: 'block', _key: style, style, children: [] }) as PortableTextBlock

describe('findSkippedHeading', () => {
  it('accepts headings that step down one level at a time', () => {
    expect(findSkippedHeading(['h2', 'normal', 'h3', 'h4', 'h2'].map(block))).toBe(true)
  })

  it('flags a body that starts at h3', () => {
    expect(findSkippedHeading([block('h3')])).toMatch(/h1 to h3/)
  })

  it('flags a jump from h2 to h4', () => {
    expect(findSkippedHeading(['h2', 'h4'].map(block))).toMatch(/h2 to h4/)
  })

  it('ignores non-text blocks and empty bodies', () => {
    expect(findSkippedHeading([{ _type: 'callout', _key: 'c' }])).toBe(true)
    expect(findSkippedHeading(undefined)).toBe(true)
  })
})

describe('lengthBetween', () => {
  it('passes empty values and values in range', () => {
    expect(lengthBetween(undefined, 2, 5)).toBe(true)
    expect(lengthBetween('abc', 2, 5)).toBe(true)
  })

  it('reports short and long values with the current length', () => {
    expect(lengthBetween('a', 2, 5)).toMatch(/at least 2.*now 1/)
    expect(lengthBetween('abcdef', 2, 5)).toMatch(/at most 5.*now 6/)
  })
})
