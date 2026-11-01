import { CHANGE_TYPES, sortTypes } from './types'

// RSS 2.0 for the changelog (docs/05-interactive-features.md §11). Pure functions, so the
// route handler only fetches and wraps the string in a Response.

export interface FeedItem {
  title: string
  slug: string
  /** Release date, `YYYY-MM-DD`. */
  date: string
  types: readonly string[]
  summary: string
}

export interface Feed {
  title: string
  description: string
  /** Absolute site origin without a trailing slash, e.g. https://ferrybox.demo.sergeyterehov.com. */
  siteUrl: string
  items: readonly FeedItem[]
}

const XML_ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&apos;',
}

/** Escapes text for an XML element or attribute and drops characters XML 1.0 forbids. */
export function escapeXml(text: string) {
  return text
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, '')
    .replace(/[&<>"']/g, (char) => XML_ENTITIES[char] ?? char)
}

/**
 * RFC 822 date in GMT, e.g. "Thu, 22 Oct 2026 00:00:00 GMT". A bare date means midnight UTC.
 * `toUTCString` is specified to produce exactly this shape (two-digit day, English names).
 */
export function toRfc822(date: string | Date) {
  const value = typeof date === 'string' ? new Date(date) : date
  if (Number.isNaN(value.getTime())) throw new RangeError(`Invalid date: ${String(date)}`)
  return value.toUTCString()
}

export const changelogUrl = (siteUrl: string, slug?: string) =>
  slug ? `${siteUrl}/changelog/${encodeURIComponent(slug)}` : `${siteUrl}/changelog`

function renderItem(item: FeedItem, siteUrl: string) {
  const link = escapeXml(changelogUrl(siteUrl, item.slug))
  const categories = sortTypes(item.types).map(
    (type) => `      <category>${CHANGE_TYPES[type]}</category>`,
  )
  return [
    '    <item>',
    `      <title>${escapeXml(item.title)}</title>`,
    `      <link>${link}</link>`,
    `      <guid isPermaLink="true">${link}</guid>`,
    `      <pubDate>${toRfc822(item.date)}</pubDate>`,
    `      <description>${escapeXml(item.summary)}</description>`,
    ...categories,
    '    </item>',
  ].join('\n')
}

/** Builds the feed. Items are expected newest first; the newest date becomes lastBuildDate. */
export function buildRss({ title, description, siteUrl, items }: Feed) {
  const channelLink = escapeXml(changelogUrl(siteUrl))
  const selfLink = escapeXml(`${changelogUrl(siteUrl)}/rss.xml`)
  const latest = items[0]
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${escapeXml(title)}</title>`,
    `    <link>${channelLink}</link>`,
    `    <description>${escapeXml(description)}</description>`,
    '    <language>en-us</language>',
    ...(latest ? [`    <lastBuildDate>${toRfc822(latest.date)}</lastBuildDate>`] : []),
    `    <atom:link href="${selfLink}" rel="self" type="application/rss+xml"/>`,
    ...items.map((item) => renderItem(item, siteUrl)),
    '  </channel>',
    '</rss>',
    '',
  ].join('\n')
}
