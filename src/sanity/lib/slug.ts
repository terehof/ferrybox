import { defineField } from 'sanity'

const MAX_LENGTH = 96

/** Lowercase, dashes, and – for nested page paths – `/` kept as a separator. */
export function slugify(input: string, { nested = false } = {}): string {
  const segments = nested ? input.split('/') : [input]
  return segments
    .map((segment) =>
      segment
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/&/g, ' and ')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, ''),
    )
    .filter(Boolean)
    .join('/')
    .slice(0, MAX_LENGTH)
}

/** Returns an error message, or true when the slug is valid. */
export function checkSlug(current: string | undefined, { nested = false } = {}): string | true {
  if (!current) return true
  if (current !== current.toLowerCase()) return 'Use lowercase letters only'
  if (current.startsWith('/') || current.endsWith('/')) return 'No leading or trailing slash'
  if (!nested && current.includes('/')) return 'No slashes in this slug'
  if (!/^[a-z0-9]+(?:[-/][a-z0-9]+)*$/.test(current)) {
    return 'Only letters, digits and single dashes' + (nested ? ' (and / between segments)' : '')
  }
  return true
}

export function slugField({
  source = 'title',
  nested = false,
  group,
}: { source?: string; nested?: boolean; group?: string } = {}) {
  return defineField({
    name: 'slug',
    type: 'slug',
    ...(group && { group }),
    ...(nested && { description: 'Use / for nested pages, e.g. legal/privacy' }),
    options: {
      source,
      maxLength: MAX_LENGTH,
      slugify: (input: string) => slugify(input, { nested }),
    },
    validation: (rule) => rule.required().custom((value) => checkSlug(value?.current, { nested })),
  })
}
