import { toPlainText } from 'next-sanity'
import type {
  Article,
  BlogPosting,
  BreadcrumbList,
  FAQPage,
  Organization,
  SoftwareApplication,
  WebSite,
  WithContext,
} from 'schema-dts'

import { env } from '@/lib/env'
import { urlFor, type ImageValue } from '@/sanity/image'
import type {
  BlockOf,
  ChangelogPermalink,
  CustomerStory,
  Post,
  PricingPlan,
  Settings,
} from '@/sanity/types'

import { SITE_NAME } from './metadata'

// JSON-LD per docs/07-seo.md § Structured data. No Review or AggregateRating: the customers
// are fictional, and fictional ratings in rich results would be misleading.

export const absoluteUrl = (path: string) =>
  path === '/' ? env.NEXT_PUBLIC_SITE_URL : `${env.NEXT_PUBLIC_SITE_URL}${path}`

const ORGANIZATION_ID = `${env.NEXT_PUBLIC_SITE_URL}/#organization`
const publisher = { '@id': ORGANIZATION_ID }

const imageUrl = (image: ImageValue | null | undefined, width = 1200) =>
  image?.asset
    ? urlFor({ ...image, asset: image.asset })
        .width(width)
        .url()
    : undefined

export function organizationJsonLd(settings: Settings): WithContext<Organization> {
  const org = settings.organization
  const sameAs = org?.sameAs?.filter(Boolean) ?? []
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: org?.name ?? SITE_NAME,
    url: absoluteUrl('/'),
    logo: imageUrl(org?.logo, 512) ?? absoluteUrl('/icon.svg'),
    ...(sameAs.length > 0 && { sameAs }),
  }
}

export function webSiteJsonLd(settings: Settings): WithContext<WebSite> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: settings.title,
    url: absoluteUrl('/'),
    ...(settings.description && { description: settings.description }),
    publisher,
  }
}

/** Free up to the Agency plan's monthly seat price; custom plans have no list price. */
export function softwareApplicationJsonLd(
  plans: Pick<PricingPlan, 'isCustom' | 'priceMonthly'>[],
  description?: string | null,
): WithContext<SoftwareApplication> {
  const prices = plans.flatMap((plan) =>
    !plan.isCustom && typeof plan.priceMonthly === 'number' ? [plan.priceMonthly] : [],
  )
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: SITE_NAME,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    url: absoluteUrl('/pricing'),
    ...(description && { description }),
    offers: {
      '@type': 'AggregateOffer',
      lowPrice: Math.min(0, ...prices),
      highPrice: Math.max(0, ...prices),
      priceCurrency: 'USD',
      offerCount: plans.length,
    },
  }
}

/** One FAQPage for every faq block on the page (Google allows one per page). */
export function faqPageJsonLd(blocks: BlockOf<'faq'>[]): WithContext<FAQPage> | null {
  const items = blocks.flatMap((block) => block.items)
  if (items.length === 0) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: toPlainText(item.answer) },
    })),
  }
}

export interface Crumb {
  name: string
  /** Omitted for the current page. */
  path?: string
}

export function breadcrumbJsonLd(crumbs: Crumb[]): WithContext<BreadcrumbList> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      ...(crumb.path && { item: absoluteUrl(crumb.path) }),
    })),
  }
}

export function blogPostingJsonLd(post: Post, path: string): WithContext<BlogPosting> {
  const image = imageUrl(post.coverImage)
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    url: absoluteUrl(path),
    mainEntityOfPage: absoluteUrl(path),
    ...(image && { image }),
    datePublished: post.publishedAt,
    dateModified: post._updatedAt,
    author: { '@type': 'Person', name: post.author.name, jobTitle: post.author.role },
    publisher,
  }
}

export function articleJsonLd(story: CustomerStory, path: string): WithContext<Article> {
  const image = imageUrl(story.coverImage)
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: story.title,
    url: absoluteUrl(path),
    mainEntityOfPage: absoluteUrl(path),
    ...(image && { image }),
    datePublished: story._createdAt,
    dateModified: story._updatedAt,
    author: publisher,
    publisher,
    about: { '@type': 'Organization', name: story.companyName },
  }
}

/** Lightweight: release notes have no author or cover image of their own. */
export function changelogPostingJsonLd(
  entry: ChangelogPermalink,
  path: string,
): WithContext<BlogPosting> {
  const image = imageUrl(entry.image)
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: entry.title,
    description: entry.summary,
    url: absoluteUrl(path),
    ...(image && { image }),
    datePublished: entry.date,
    dateModified: entry._updatedAt,
    author: publisher,
    publisher,
  }
}
