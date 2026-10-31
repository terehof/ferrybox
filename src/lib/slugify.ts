// Shared by the Studio's slug fields and the blog's heading ids, so it must not import `sanity`.

export const SLUG_MAX_LENGTH = 96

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
    .slice(0, SLUG_MAX_LENGTH)
}
