/*
 * A small Markdown subset → Portable Text, so seed copy can be written as plain text.
 *
 *   ## / ### / ####   headings          - item / 1. item   lists
 *   > text            blockquote        :::tip … :::       callout (tip | note | warning)
 *   **strong**  *em*  `code`  [label](href)
 *
 * Link hrefs: https:// or mailto: → external, /path → path, #id → anchor,
 * ref:<documentId> → internal reference. Keys are sequential, so re-running the
 * seed produces identical documents.
 */

type LinkDef =
  | { _type: 'link'; _key: string; type: 'external'; external: string }
  | { _type: 'link'; _key: string; type: 'path'; path: string }
  | { _type: 'link'; _key: string; type: 'anchor'; anchor: string }
  | {
      _type: 'link'
      _key: string
      type: 'internal'
      internal: { _type: 'reference'; _ref: string }
    }

interface Span {
  _type: 'span'
  _key: string
  text: string
  marks: string[]
}

export interface TextBlock {
  _type: 'block'
  _key: string
  style: string
  children: Span[]
  markDefs: LinkDef[]
  listItem?: 'bullet' | 'number'
  level?: number
}

export interface Callout {
  _type: 'callout'
  _key: string
  tone: 'tip' | 'note' | 'warning'
  body: TextBlock[]
}

export type RichBlock = TextBlock | Callout

const HEADING = /^(#{2,4}) (.+)$/
const BULLET = /^- (.+)$/
const NUMBER = /^\d+\. (.+)$/
const CALLOUT = /^:::(tip|note|warning)$/
const INLINE = /\*\*(.+?)\*\*|\*(.+?)\*|`(.+?)`|\[(.+?)\]\((.+?)\)/g

export function linkDef(href: string, key: string): LinkDef {
  if (href.startsWith('https://') || href.startsWith('mailto:')) {
    return { _type: 'link', _key: key, type: 'external', external: href }
  }
  if (href.startsWith('/')) return { _type: 'link', _key: key, type: 'path', path: href }
  if (href.startsWith('#'))
    return { _type: 'link', _key: key, type: 'anchor', anchor: href.slice(1) }
  if (href.startsWith('ref:')) {
    return {
      _type: 'link',
      _key: key,
      type: 'internal',
      internal: { _type: 'reference', _ref: href.slice(4) },
    }
  }
  throw new Error(`Unsupported link href: ${href}`)
}

function createKeys(prefix: string) {
  let count = 0
  return () => `${prefix}${(count++).toString(36)}`
}

function textBlock(
  text: string,
  nextKey: () => string,
  extra: Pick<TextBlock, 'style'> & Partial<Pick<TextBlock, 'listItem' | 'level'>>,
): TextBlock {
  const children: Span[] = []
  const markDefs: LinkDef[] = []
  const push = (value: string, marks: string[] = []) => {
    if (value) children.push({ _type: 'span', _key: nextKey(), text: value, marks })
  }

  let last = 0
  for (const match of text.matchAll(INLINE)) {
    push(text.slice(last, match.index))
    const [, strong, em, code, label, href] = match
    if (strong !== undefined) push(strong, ['strong'])
    else if (em !== undefined) push(em, ['em'])
    else if (code !== undefined) push(code, ['code'])
    else if (label !== undefined && href !== undefined) {
      const def = linkDef(href, nextKey())
      markDefs.push(def)
      push(label, [def._key])
    }
    last = match.index + match[0].length
  }
  push(text.slice(last))
  if (children.length === 0) push(' ')

  return { _type: 'block', _key: nextKey(), children, markDefs, ...extra }
}

/** Converts the Markdown subset to Portable Text blocks. */
export function md(source: string, { prefix = 'b' } = {}): RichBlock[] {
  const nextKey = createKeys(prefix)
  const lines = source.trim().split('\n')
  const blocks: RichBlock[] = []
  let paragraph: string[] = []
  let quote: string[] = []

  const flush = () => {
    if (paragraph.length) blocks.push(textBlock(paragraph.join(' '), nextKey, { style: 'normal' }))
    if (quote.length) blocks.push(textBlock(quote.join(' '), nextKey, { style: 'blockquote' }))
    paragraph = []
    quote = []
  }

  for (let index = 0; index < lines.length; index++) {
    const line = (lines[index] ?? '').trim()
    const callout = CALLOUT.exec(line)
    const heading = HEADING.exec(line)
    const bullet = BULLET.exec(line)
    const numbered = NUMBER.exec(line)

    if (!line) {
      flush()
    } else if (callout?.[1]) {
      flush()
      const body: string[] = []
      while (index + 1 < lines.length && (lines[index + 1] ?? '').trim() !== ':::') {
        body.push(lines[++index] ?? '')
      }
      index++ // skip the closing :::
      blocks.push({
        _type: 'callout',
        _key: nextKey(),
        tone: callout[1] as Callout['tone'],
        body: md(body.join('\n'), { prefix: `${prefix}c${blocks.length.toString(36)}` }).filter(
          (block): block is TextBlock => block._type === 'block',
        ),
      })
    } else if (heading?.[1] && heading[2]) {
      flush()
      blocks.push(textBlock(heading[2], nextKey, { style: `h${heading[1].length}` }))
    } else if (bullet?.[1]) {
      flush()
      blocks.push(textBlock(bullet[1], nextKey, { style: 'normal', listItem: 'bullet', level: 1 }))
    } else if (numbered?.[1]) {
      flush()
      blocks.push(
        textBlock(numbered[1], nextKey, { style: 'normal', listItem: 'number', level: 1 }),
      )
    } else if (line.startsWith('> ')) {
      if (paragraph.length) flush()
      quote.push(line.slice(2))
    } else {
      if (quote.length) flush()
      paragraph.push(line)
    }
  }
  flush()
  return blocks
}

/** Plain text of the blocks – for word counts in tests. */
export function plainText(blocks: RichBlock[]): string {
  return blocks
    .flatMap((block) => (block._type === 'block' ? [block] : block.body))
    .map((block) => block.children.map((span) => span.text).join(''))
    .join('\n')
}
