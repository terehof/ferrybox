import type { PortableTextBlock } from 'sanity'

/** Soft length check for strings: returns a warning message or true. */
export function lengthBetween(value: string | undefined, min: number, max: number): string | true {
  if (!value) return true
  if (value.length < min) return `Aim for at least ${min} characters (now ${value.length})`
  if (value.length > max) return `Aim for at most ${max} characters (now ${value.length})`
  return true
}

const HEADING_LEVEL: Record<string, number> = { h2: 2, h3: 3, h4: 4 }

/**
 * Headings must not skip a level (h2 → h4). The page title is the h1, so the first
 * heading in a body may be an h2 only.
 */
export function findSkippedHeading(blocks: PortableTextBlock[] | undefined): string | true {
  let previous = 1
  for (const block of blocks ?? []) {
    if (block._type !== 'block') continue
    const style = (block as { style?: string }).style
    const level = style ? HEADING_LEVEL[style] : undefined
    if (!level) continue
    if (level > previous + 1) {
      return `Heading levels skip from h${previous} to h${level} – use h${previous + 1} instead`
    }
    previous = level
  }
  return true
}

export const HTTPS_OR_MAILTO = { scheme: ['https', 'mailto'] }
export const HEX_COLOR = /^#[0-9a-f]{6}$/i
