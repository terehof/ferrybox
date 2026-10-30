import type { PortableTextBlock } from 'sanity'

/** Plain text of the first text block – for previews of rich-text-only objects. */
export function firstBlockText(blocks: PortableTextBlock[] | undefined): string | undefined {
  const block = blocks?.find((b) => b._type === 'block')
  const children = (block as { children?: { text?: string }[] } | undefined)?.children
  const text = children?.map((child) => child.text ?? '').join('')
  return text === '' ? undefined : text
}

/** `hidden` callback: hide a field unless a sibling field has the given value. */
export function hiddenUnless(key: string, value: string) {
  return ({ parent }: { parent?: unknown }) =>
    (parent as Record<string, unknown> | undefined)?.[key] !== value
}
