import { describe, expect, it } from 'vitest'

import { buildRss, escapeXml, toRfc822 } from './rss'

const SITE = 'https://ferrybox.example'

const item = {
  title: 'Frame-accurate video review',
  slug: 'video-review',
  date: '2026-10-22',
  types: ['new'],
  summary: 'Clients can now comment on a specific frame of a video.',
}

describe('escapeXml', () => {
  it('escapes the five XML special characters', () => {
    expect(escapeXml(`Tom & Jerry's <"quote">`)).toBe(
      'Tom &amp; Jerry&apos;s &lt;&quot;quote&quot;&gt;',
    )
  })

  it('escapes ampersands of existing entities and drops characters XML forbids', () => {
    expect(escapeXml('&amp;')).toBe('&amp;amp;')
    expect(escapeXml('a\u0000b\u0008c\u000Bd\tline\n')).toBe('abcd\tline\n')
  })
})

describe('toRfc822', () => {
  it('formats a bare date as midnight GMT with the weekday', () => {
    expect(toRfc822('2026-10-22')).toBe('Thu, 22 Oct 2026 00:00:00 GMT')
    expect(toRfc822('2026-03-01')).toBe('Sun, 01 Mar 2026 00:00:00 GMT')
  })

  it('converts datetimes to GMT', () => {
    expect(toRfc822('2026-01-05T23:30:09-02:00')).toBe('Tue, 06 Jan 2026 01:30:09 GMT')
  })

  it('throws on an invalid date', () => {
    expect(() => toRfc822('not a date')).toThrow(RangeError)
  })
})

describe('buildRss', () => {
  const feed = buildRss({
    title: 'Ferrybox changelog',
    description: 'New features & fixes',
    siteUrl: SITE,
    items: [
      item,
      {
        ...item,
        title: 'Faster <uploads>',
        slug: 'faster-uploads',
        date: '2026-10-08',
        types: ['fixed', 'improved', 'unknown'],
      },
    ],
  })

  it('declares RSS 2.0 with a self link and escaped channel text', () => {
    expect(feed.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"')).toBe(true)
    expect(feed).toContain(`<link>${SITE}/changelog</link>`)
    expect(feed).toContain('<description>New features &amp; fixes</description>')
    expect(feed).toContain(
      `<atom:link href="${SITE}/changelog/rss.xml" rel="self" type="application/rss+xml"/>`,
    )
    expect(feed).toContain('<lastBuildDate>Thu, 22 Oct 2026 00:00:00 GMT</lastBuildDate>')
  })

  it('renders each item with an absolute permalink as link and guid', () => {
    expect(feed).toContain(
      [
        '    <item>',
        '      <title>Frame-accurate video review</title>',
        `      <link>${SITE}/changelog/video-review</link>`,
        `      <guid isPermaLink="true">${SITE}/changelog/video-review</guid>`,
        '      <pubDate>Thu, 22 Oct 2026 00:00:00 GMT</pubDate>',
        '      <description>Clients can now comment on a specific frame of a video.</description>',
        '      <category>New</category>',
        '    </item>',
      ].join('\n'),
    )
  })

  it('escapes item titles and lists one category per known type in display order', () => {
    expect(feed).toContain('<title>Faster &lt;uploads&gt;</title>')
    expect(feed).toContain('<category>Improved</category>\n      <category>Fixed</category>')
    expect(feed).not.toContain('unknown')
  })

  it('keeps an empty feed valid', () => {
    const empty = buildRss({ title: 'T', description: 'D', siteUrl: SITE, items: [] })
    expect(empty).not.toContain('<item>')
    expect(empty).not.toContain('lastBuildDate')
    expect(empty).toContain('</channel>')
  })
})
