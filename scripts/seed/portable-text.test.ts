import { describe, expect, it } from 'vitest'

import { linkDef, md, plainText, type TextBlock } from './portable-text'

const text = (block: unknown) => (block as TextBlock).children.map((span) => span.text).join('')

describe('md', () => {
  it('turns headings, paragraphs and lists into blocks', () => {
    const blocks = md(`
## Why approvals stall

Most approvals stall
for one reason.

- Unclear ask
- No deadline

1. Ask
2. Wait
`) as TextBlock[]

    expect(blocks.map((block) => [block.style, block.listItem])).toEqual([
      ['h2', undefined],
      ['normal', undefined],
      ['normal', 'bullet'],
      ['normal', 'bullet'],
      ['normal', 'number'],
      ['normal', 'number'],
    ])
    expect(text(blocks[1])).toBe('Most approvals stall for one reason.')
  })

  it('parses inline marks and links', () => {
    const [block] = md('Use **one** *clear* `ask` and [book a demo](/book-a-demo).') as TextBlock[]
    expect(block?.children.map((span) => [span.text, span.marks])).toEqual([
      ['Use ', []],
      ['one', ['strong']],
      [' ', []],
      ['clear', ['em']],
      [' ', []],
      ['ask', ['code']],
      [' and ', []],
      ['book a demo', [block?.markDefs[0]?._key]],
      ['.', []],
    ])
    expect(block?.markDefs[0]).toMatchObject({ type: 'path', path: '/book-a-demo' })
  })

  it('builds callouts and blockquotes', () => {
    const blocks = md(`
> Quoted line.

:::tip
Send it on **Tuesday**.
:::

After.
`)
    expect(blocks.map((block) => block._type)).toEqual(['block', 'callout', 'block'])
    expect((blocks[0] as TextBlock).style).toBe('blockquote')
    const callout = blocks[1]
    expect(callout?._type === 'callout' && callout.tone).toBe('tip')
    expect(plainText(blocks)).toBe('Quoted line.\nSend it on Tuesday.\nAfter.')
  })

  it('produces stable, unique keys', () => {
    const source = '## A\n\nB [c](https://example.com)\n\n:::note\nD\n:::'
    expect(md(source)).toEqual(md(source))
    const keys = JSON.stringify(md(source)).match(/"_key":"[^"]+"/g) ?? []
    expect(new Set(keys).size).toBe(keys.length)
  })
})

describe('linkDef', () => {
  it('maps hrefs to link types', () => {
    expect(linkDef('https://x.dev', 'k')).toMatchObject({ type: 'external' })
    expect(linkDef('mailto:a@b.c', 'k')).toMatchObject({ type: 'external' })
    expect(linkDef('#faq', 'k')).toMatchObject({ type: 'anchor', anchor: 'faq' })
    expect(linkDef('ref:post.x', 'k')).toMatchObject({ internal: { _ref: 'post.x' } })
    expect(() => linkDef('ftp://x', 'k')).toThrow()
  })
})
