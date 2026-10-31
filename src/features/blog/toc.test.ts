import { describe, expect, it } from 'vitest'

import { buildToc, headingIds } from './toc'

const block = (key: string, style: string, text: string) => ({
  _type: 'block',
  _key: key,
  style,
  children: [{ text }],
})

describe('buildToc', () => {
  it('lists h2 and h3 blocks with slug ids, skipping other blocks', () => {
    const body = [
      block('a', 'h2', 'Why approvals stall'),
      block('b', 'normal', 'Body text'),
      block('c', 'h3', 'Make "approved" a button'),
      block('d', 'h4', 'Too deep'),
      { _type: 'callout', _key: 'e' },
    ]
    expect(buildToc(body)).toEqual([
      { id: 'why-approvals-stall', text: 'Why approvals stall', level: 2 },
      { id: 'make-approved-a-button', text: 'Make "approved" a button', level: 3 },
    ])
  })

  it('de-duplicates ids with -2, -3', () => {
    const body = [
      block('a', 'h2', 'Checklist'),
      block('b', 'h3', 'Checklist'),
      block('c', 'h2', 'Checklist'),
    ]
    expect(buildToc(body).map((entry) => entry.id)).toEqual([
      'checklist',
      'checklist-2',
      'checklist-3',
    ])
  })

  it('never reuses an id a heading already took literally', () => {
    const body = [block('a', 'h2', 'FAQ 2'), block('b', 'h2', 'FAQ'), block('c', 'h2', 'FAQ')]
    expect(buildToc(body).map((entry) => entry.id)).toEqual(['faq-2', 'faq', 'faq-3'])
  })

  it('joins spans and falls back to "section" for text without letters', () => {
    const body = [
      {
        _type: 'block',
        _key: 'a',
        style: 'h2',
        children: [{ text: 'Split ' }, { text: 'heading' }],
      },
      block('b', 'h2', '!!!'),
    ]
    expect(buildToc(body).map((entry) => entry.id)).toEqual(['split-heading', 'section'])
  })

  it('handles an empty body', () => {
    expect(buildToc(null)).toEqual([])
  })
})

describe('headingIds', () => {
  it('maps block keys to the TOC ids', () => {
    const body = [block('a', 'h2', 'Intro'), block('b', 'h2', 'Intro')]
    expect(headingIds(body)).toEqual(
      new Map([
        ['a', 'intro'],
        ['b', 'intro-2'],
      ]),
    )
  })
})
