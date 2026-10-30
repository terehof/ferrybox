import { linkDef } from './portable-text'

/*
 * Builders that keep the content files short. Images are written as `upload(...)`
 * placeholders; seed.ts uploads the files and swaps in asset references. Array item
 * `_key`s are added by seed.ts too.
 *
 * IDs use dashes, not dots: Sanity treats IDs with a dot as private, so a public
 * dataset wouldn't serve them without a token.
 */

export interface SeedDocument {
  _id: string
  _type: string
  [field: string]: unknown
}

export interface UploadSource {
  file?: string
  svg?: { content: string; filename: string }
}

export const ref = (id: string) => ({ _type: 'reference' as const, _ref: id })

export const slug = (current: string) => ({ _type: 'slug' as const, current })

/** Same href rules as the Markdown links: https://, mailto:, /path, #anchor, ref:<id>. */
export function link(href: string) {
  const value: Partial<ReturnType<typeof linkDef>> = linkDef(href, '')
  delete value._key
  return value
}

export const cta = (
  label: string,
  href: string,
  style: 'primary' | 'secondary' | 'ghost' = 'primary',
) => ({
  _type: 'cta' as const,
  label,
  link: link(href),
  style,
})

export const nav = (label: string, href: string) => ({
  _type: 'navItem' as const,
  label,
  link: link(href),
})

/** An image field to be filled from a file in the repo (path relative to the repo root). */
export function upload(
  file: string,
  {
    alt,
    type = 'accessibleImage',
    caption,
  }: { alt?: string; type?: string; caption?: string } = {},
) {
  return {
    _type: type,
    _upload: { file } satisfies UploadSource,
    ...(type === 'accessibleImage' && { decorative: !alt }),
    ...(alt && { alt }),
    ...(caption && { caption }),
  }
}

/** An image field filled from SVG markup generated at seed time. */
export function uploadSvg(content: string, filename: string) {
  return { _type: 'image', _upload: { svg: { content, filename } } satisfies UploadSource }
}

export const stat = (value: string, label: string, footnote?: string) => ({
  _type: 'stat' as const,
  value,
  label,
  ...(footnote && { footnote }),
})
