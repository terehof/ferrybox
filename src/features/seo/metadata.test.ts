import { describe, expect, it } from 'vitest'

import { buildMetadata, DEFAULT_OG_IMAGE, indexingAllowed } from './metadata'

const OG_IMAGE = { asset: { _ref: 'image-ab12-2400x1260-jpg' } }

describe('indexingAllowed', () => {
  it('opens indexing only on production with the flag', () => {
    expect(indexingAllowed(true, 'production')).toBe(true)
    expect(indexingAllowed(true, 'preview')).toBe(false)
    expect(indexingAllowed(true, undefined)).toBe(false)
    expect(indexingAllowed(false, 'production')).toBe(false)
  })
})

describe('buildMetadata', () => {
  it('uses the document title and description, canonical and the default image', () => {
    const metadata = buildMetadata({
      title: 'Pricing',
      description: 'Seat pricing.',
      path: '/pricing',
      indexable: true,
    })
    expect(metadata.title).toBe('Pricing')
    expect(metadata.description).toBe('Seat pricing.')
    expect(metadata.alternates).toEqual({ canonical: '/pricing' })
    expect(metadata.robots).toBeUndefined()
    expect(metadata.openGraph).toMatchObject({
      type: 'website',
      siteName: 'Ferrybox',
      url: '/pricing',
      title: 'Pricing',
      images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630 }],
    })
  })

  it('lets the seo object win, with an absolute title', () => {
    const metadata = buildMetadata({
      title: 'Pricing',
      description: 'Seat pricing.',
      seo: { title: 'Ferrybox pricing', description: 'Plans from free.', ogImage: OG_IMAGE },
      path: '/pricing',
      ownImage: true,
      indexable: true,
    })
    expect(metadata.title).toEqual({ absolute: 'Ferrybox pricing' })
    expect(metadata.description).toBe('Plans from free.')
    const images = (metadata.openGraph as { images: { url: string }[] }).images
    expect(images[0]?.url).toBe(
      'https://cdn.sanity.io/images/test/production/ab12-2400x1260.jpg?w=1200&h=630&fm=png&fit=crop',
    )
  })

  it('leaves the image to the route file when the route has one', () => {
    const metadata = buildMetadata({ title: 'Post', path: '/blog/post', ownImage: true })
    expect(metadata.openGraph).not.toHaveProperty('images')
  })

  it('keeps the site default title when none is given', () => {
    const metadata = buildMetadata({ path: '/', indexable: true })
    expect(metadata).not.toHaveProperty('title')
    expect(metadata.openGraph?.title).toEqual({
      absolute: 'Ferrybox – the client portal for agencies',
    })
  })

  it('noindexes previews and documents marked noIndex', () => {
    expect(buildMetadata({ path: '/a', indexable: false }).robots).toEqual({
      index: false,
      follow: false,
    })
    expect(buildMetadata({ path: '/a', seo: { noIndex: true }, indexable: true }).robots).toEqual({
      index: false,
      follow: true,
    })
  })

  it('marks articles with their dates and authors', () => {
    const metadata = buildMetadata({
      title: 'Post',
      path: '/blog/post',
      article: { publishedTime: '2026-10-01', modifiedTime: '2026-10-02', authors: ['Ann'] },
    })
    expect(metadata.openGraph).toMatchObject({
      type: 'article',
      publishedTime: '2026-10-01',
      modifiedTime: '2026-10-02',
      authors: ['Ann'],
    })
  })
})
