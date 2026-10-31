import { slugify } from '@/lib/slugify'

// The post's table of contents, built on the server from the Portable Text h2/h3 blocks.
// The same ids go on the headings (via `headingIds`) and the TOC links, so both always agree.

export const TOC_MIN_HEADINGS = 3

export interface TocEntry {
  id: string
  text: string
  level: 2 | 3
}

interface Block {
  _type: string
  _key?: string
  style?: string | null
  children?: { text?: string | null }[] | null
}

const isHeading = (block: Block): block is Block & { style: 'h2' | 'h3' } =>
  block._type === 'block' && (block.style === 'h2' || block.style === 'h3')

export const blockText = (block: Block) =>
  (block.children ?? []).map((span) => span.text ?? '').join('')

/** Slug ids, de-duplicated with `-2`, `-3`…; a heading with no slug-able text becomes `section`. */
export function buildToc(body: readonly Block[] | null | undefined): TocEntry[] {
  const taken = new Set<string>()
  return (body ?? []).filter(isHeading).map((block) => {
    const text = blockText(block).trim()
    const base = slugify(text) || 'section'
    let id = base
    for (let n = 2; taken.has(id); n++) id = `${base}-${n.toString()}`
    taken.add(id)
    return { id, text, level: block.style === 'h2' ? 2 : 3 }
  })
}

/** Maps each heading block's `_key` to its id, for the heading serializers. */
export function headingIds(body: readonly Block[] | null | undefined): Map<string, string> {
  const headings = (body ?? []).filter(isHeading)
  const toc = buildToc(body)
  return new Map(headings.map((block, index) => [block._key ?? '', toc[index]?.id ?? '']))
}
