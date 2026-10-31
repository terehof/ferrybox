import { describe, expect, it } from 'vitest'

import { serializeJsonLd } from './JsonLd'
import { breadcrumbJsonLd, faqPageJsonLd, softwareApplicationJsonLd } from './schema'

describe('serializeJsonLd', () => {
  it('escapes < so a value cannot close the script tag', () => {
    const json = serializeJsonLd({
      '@context': 'https://schema.org',
      '@type': 'Thing',
      name: '</script><script>alert(1)</script>',
    })
    expect(json).not.toContain('<')
    expect(JSON.parse(json)).toMatchObject({ name: '</script><script>alert(1)</script>' })
  })
})

describe('softwareApplicationJsonLd', () => {
  it('spans free to the highest list price, skipping custom plans', () => {
    const data = softwareApplicationJsonLd([
      { isCustom: false, priceMonthly: 0 },
      { isCustom: false, priceMonthly: 25 },
      { isCustom: false, priceMonthly: 40 },
      { isCustom: true, priceMonthly: null },
    ])
    expect(data.offers).toMatchObject({
      '@type': 'AggregateOffer',
      lowPrice: 0,
      highPrice: 40,
      priceCurrency: 'USD',
    })
    expect(data).toMatchObject({
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
    })
  })
})

describe('faqPageJsonLd', () => {
  const answer = [
    {
      _type: 'block' as const,
      _key: 'a',
      children: [{ _type: 'span' as const, _key: 's', text: 'Yes, always.' }],
    },
  ]

  it('merges every faq block into one FAQPage with plain-text answers', () => {
    const data = faqPageJsonLd([
      { _type: 'faq', _key: '1', items: [{ _key: 'q1', question: 'Free?', answer }] },
      { _type: 'faq', _key: '2', items: [{ _key: 'q2', question: 'SSO?', answer }] },
    ] as never)
    expect(data?.mainEntity).toEqual([
      {
        '@type': 'Question',
        name: 'Free?',
        acceptedAnswer: { '@type': 'Answer', text: 'Yes, always.' },
      },
      {
        '@type': 'Question',
        name: 'SSO?',
        acceptedAnswer: { '@type': 'Answer', text: 'Yes, always.' },
      },
    ])
  })

  it('returns null without questions', () => {
    expect(faqPageJsonLd([])).toBeNull()
  })
})

describe('breadcrumbJsonLd', () => {
  it('numbers the trail and leaves the current page without a URL', () => {
    const data = breadcrumbJsonLd([{ name: 'Blog', path: '/blog' }, { name: 'Post' }])
    expect(data.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Blog', item: 'http://localhost:3000/blog' },
      { '@type': 'ListItem', position: 2, name: 'Post' },
    ])
  })
})
