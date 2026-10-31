import { stegaEncodeSourceMap } from '@sanity/client/stega'
import { describe, expect, it } from 'vitest'

import { stegaFilter } from './stega'

/** Encodes `result` as if every top-level key came from the same field of one page. */
function encode<T extends Record<string, unknown>>(result: T, paths: Record<keyof T, string>) {
  const keys = Object.keys(result) as (keyof T & string)[]
  const sourcePaths = keys.map((key) => paths[key])
  return stegaEncodeSourceMap(
    result,
    {
      documents: [{ _id: 'page-home', _type: 'page' }],
      paths: sourcePaths,
      mappings: Object.fromEntries(
        keys.map((key, index) => [
          `$['${key}']`,
          { type: 'value', source: { type: 'documentValue', document: 0, path: index } },
        ]),
      ),
    },
    { enabled: true, studioUrl: '/studio', filter: stegaFilter },
  )
}

describe('stegaFilter', () => {
  it('encodes free text', () => {
    const { heading } = encode({ heading: 'Ship faster' }, { heading: "$['heading']" })
    expect(heading).not.toBe('Ship faster')
  })

  it('leaves option-list values plain so lookups still match', () => {
    const result = encode(
      { kind: 'image', tone: 'tip', group: 'Billing', style: 'h2', type: 'feature' },
      {
        kind: "$['pageBuilder'][0]['media']['kind']",
        tone: "$['body'][1]['tone']",
        group: "$['group']",
        style: "$['body'][2]['style']",
        type: "$['types'][0]",
      },
    )
    expect(result).toEqual({
      kind: 'image',
      tone: 'tip',
      group: 'Billing',
      style: 'h2',
      type: 'feature',
    })
  })
})
