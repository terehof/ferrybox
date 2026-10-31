import { stegaEncodeSourceMap } from '@sanity/client/stega'
import { describe, expect, it } from 'vitest'

import { findStega } from './check-stega'

// A real stega payload, made by the same encoder the draft client uses.
const encoded = stegaEncodeSourceMap(
  { title: 'Ship faster' },
  {
    documents: [{ _id: 'page-home', _type: 'page' }],
    paths: ["$['title']"],
    mappings: {
      "$['title']": {
        type: 'value',
        source: { type: 'documentValue', document: 0, path: 0 },
      },
    },
  },
  { enabled: true, studioUrl: '/studio' },
).title

describe('findStega', () => {
  it('finds encoded strings in HTML', () => {
    expect(encoded).not.toBe('Ship faster')
    expect(findStega(`<h1>${encoded}</h1>`)).toEqual(['<h1>Ship faster'])
  })

  it('passes plain HTML, including a lone zero-width character', () => {
    expect(findStega('<h1>Ship faster</h1>')).toEqual([])
    expect(findStega('<p>soft​break</p>')).toEqual([])
  })
})
