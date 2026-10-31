// Turns a `link` object from a query into an href. Routes for each linkable type live here,
// so a URL change is one edit (and the test below catches a forgotten type).

export interface LinkValue {
  type?: string | null
  path?: string | null
  external?: string | null
  anchor?: string | null
  openInNewTab?: boolean | null
  internal?: { _type: string; slug: string | null } | null
}

export const ROUTES = {
  page: (slug: string) => (slug === 'home' ? '/' : `/${slug}`),
  post: (slug: string) => `/blog/${slug}`,
  category: (slug: string) => `/blog/category/${slug}`,
  customerStory: (slug: string) => `/customers/${slug}`,
  integration: (slug: string) => `/integrations/${slug}`,
  changelogEntry: (slug: string) => `/changelog/${slug}`,
} satisfies Record<string, (slug: string) => string>

export function hrefFor(type: string, slug: string): string | undefined {
  return type in ROUTES ? ROUTES[type as keyof typeof ROUTES](slug) : undefined
}

export function resolveHref(link: LinkValue | null | undefined): string | undefined {
  switch (link?.type) {
    case 'internal':
      return link.internal?.slug ? hrefFor(link.internal._type, link.internal.slug) : undefined
    case 'path':
      return link.path ?? undefined
    case 'external':
      return link.external ?? undefined
    case 'anchor':
      return link.anchor ? `#${link.anchor}` : undefined
    default:
      return undefined
  }
}

export const isExternal = (href: string) => /^(https?:|mailto:)/.test(href)
