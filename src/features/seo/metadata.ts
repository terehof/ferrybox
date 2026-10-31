import type { Metadata } from 'next'

import { env } from '@/lib/env'
import { pngUrlFor, type ImageValue } from '@/sanity/image'

// Every route's metadata goes through buildMetadata, so the rules in docs/07-seo.md live in
// one place: title and description fallbacks, the canonical, robots and the share image.

export const SITE_NAME = 'Ferrybox'
export const DEFAULT_TITLE = 'Ferrybox – the client portal for agencies'
/** Root layout title template: a route's `title` comes out as "Pricing | Ferrybox". */
export const TITLE_TEMPLATE = `%s | ${SITE_NAME}`

/**
 * Only the production deployment with ALLOW_INDEXING=true may be indexed. Everything else
 * also sends `X-Robots-Tag: noindex, nofollow` (next.config.ts) and a disallow-all robots.txt.
 */
export const indexingAllowed = (
  allowIndexing: boolean = env.ALLOW_INDEXING,
  vercelEnv: string | undefined = process.env.VERCEL_ENV,
) => allowIndexing && vercelEnv === 'production'

/** The `seo` object every document type shares. */
export interface SeoValue {
  title?: string | null | undefined
  description?: string | null | undefined
  ogImage?: ImageValue | null
  noIndex?: boolean | null
}

export interface MetadataInput {
  /** Document title; the root template adds the brand. Omit to keep the site default. */
  title?: string | null | undefined
  /** Excerpt, summary or intro – used when `seo.description` is empty. */
  description?: string | null | undefined
  seo?: SeoValue | null | undefined
  /** Clean path for the canonical: no query string, no trailing slash. */
  path: string
  article?: {
    publishedTime?: string | null | undefined
    modifiedTime?: string | null | undefined
    authors?: string[]
  }
  /** Extra alternates, e.g. the changelog RSS feed. */
  types?: NonNullable<Metadata['alternates']>['types']
  /**
   * The route has its own opengraph-image file. A route's `openGraph` replaces the layout's,
   * images included, so every other route points at the site default explicitly.
   */
  ownImage?: boolean
  /** The route's generated image when it can't be an opengraph-image file. */
  image?: string
  /** Indexing switch, injectable for tests. */
  indexable?: boolean
}

export const OG_SIZE = { width: 1200, height: 630 }
/** src/app/opengraph-image.tsx */
export const DEFAULT_OG_IMAGE = '/opengraph-image'

function ogImageUrl(image: ImageValue | null | undefined) {
  if (!image?.asset) return undefined
  return pngUrlFor({ ...image, asset: image.asset })
    .width(OG_SIZE.width)
    .height(OG_SIZE.height)
    .fit('crop')
    .url()
}

export function buildMetadata({
  title,
  description,
  seo,
  path,
  article,
  types,
  ownImage = false,
  image: routeImage,
  indexable = indexingAllowed(),
}: MetadataInput): Metadata {
  // An editor's SEO title is the whole title, so the brand template is skipped for it.
  const pageTitle = seo?.title ? { absolute: seo.title } : (title ?? undefined)
  // The root layout gives openGraph.title the same template.
  const shareTitle = pageTitle ?? { absolute: DEFAULT_TITLE }
  const imageAlt = seo?.title ?? title ?? DEFAULT_TITLE
  const pageDescription = seo?.description ?? description ?? undefined
  // An editor's image wins; otherwise the route's own opengraph-image file fills it in (only
  // when `images` is absent), or the site default does.
  const image = ogImageUrl(seo?.ogImage) ?? routeImage ?? (ownImage ? undefined : DEFAULT_OG_IMAGE)
  const images = image ? [{ url: image, ...OG_SIZE, alt: imageAlt }] : undefined

  return {
    ...(pageTitle && { title: pageTitle }),
    ...(pageDescription && { description: pageDescription }),
    alternates: { canonical: path, ...(types && { types }) },
    ...((!indexable || seo?.noIndex) && { robots: { index: false, follow: indexable } }),
    // A route's openGraph replaces the layout's, so the site-wide fields are repeated here.
    openGraph: {
      siteName: SITE_NAME,
      locale: 'en_US',
      url: path,
      title: shareTitle,
      ...(pageDescription && { description: pageDescription }),
      ...(images && { images }),
      ...(article
        ? {
            type: 'article',
            ...(article.publishedTime && { publishedTime: article.publishedTime }),
            ...(article.modifiedTime && { modifiedTime: article.modifiedTime }),
            ...(article.authors && { authors: article.authors }),
          }
        : { type: 'website' }),
    },
    // Title, description and images are copied from openGraph by Next.
    twitter: { card: 'summary_large_image' },
  }
}
