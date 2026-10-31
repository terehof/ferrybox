import { runInNewContext } from 'node:vm'

import { describe, expect, it } from 'vitest'

import { luminance } from './IntegrationLogo'
import { filterHref, filterScript, normalize } from './filter'

describe('normalize', () => {
  it('ignores case, diacritics and extra whitespace', () => {
    expect(normalize('  Façade   Ångström ')).toBe('facade angstrom')
    expect(normalize('HubSpot\nCRM')).toBe('hubspot crm')
  })
})

describe('filterHref', () => {
  it('drops empty values so All is the bare listing', () => {
    expect(filterHref('/integrations', '', '')).toBe('/integrations')
    expect(filterHref('/integrations', '', '   ')).toBe('/integrations')
  })

  it('keeps category and trimmed query together', () => {
    expect(filterHref('/integrations', 'design', ' fig ')).toBe(
      '/integrations?category=design&q=fig',
    )
    expect(filterHref('/integrations', '', 'a&b')).toBe('/integrations?q=a%26b')
  })
})

describe('filterScript', () => {
  // A stand-in for the few DOM APIs the script touches. Running it in a fresh context also
  // proves it's self-contained: any reference to module scope would throw.
  function run(search: string) {
    const el = (dataset: Record<string, string>) => ({
      dataset,
      hidden: false,
      attrs: new Map<string, string>(),
      setAttribute(name: string, value: string) {
        this.attrs.set(name, value)
      },
      removeAttribute(name: string) {
        this.attrs.delete(name)
      },
    })
    const cards = [
      el({ category: 'design', search: normalize('Figma Share frames Design') }),
      el({ category: 'design', search: normalize('Adobe Creative Cloud Design') }),
      el({ category: 'billing', search: normalize('Stripe Invoices Billing') }),
    ]
    const chips = [
      el({ category: '', title: 'All' }),
      el({ category: 'design', title: 'Design' }),
      el({ category: 'billing', title: 'Billing' }),
    ]
    const count = { textContent: '' }
    const empty = { hidden: true }
    const document = {
      activeElement: null,
      querySelectorAll: (selector: string) => (selector.includes('card') ? cards : chips),
      querySelector: (selector: string) =>
        ({ '[data-int-count]': count, '[data-int-empty]': empty })[selector] ?? null,
    }
    runInNewContext(filterScript(), { document, location: { search }, URLSearchParams })
    return {
      visible: cards.filter((card) => !card.hidden).map((card) => card.dataset.search),
      current: chips.filter((chip) => chip.attrs.has('aria-current')).map((c) => c.dataset.title),
      count: count.textContent,
      empty: !empty.hidden,
    }
  }

  it('combines category and search', () => {
    expect(run('?category=design&q=FÍG')).toEqual({
      visible: [normalize('Figma Share frames Design')],
      current: ['Design'],
      count: '1 integration in Design',
      empty: false,
    })
  })

  it('matches every word anywhere in the card text', () => {
    expect(run('?q=invoices%20stripe').count).toBe('1 integration')
  })

  it('falls back to All for an unknown category', () => {
    expect(run('?category=nope')).toMatchObject({ current: ['All'], count: '3 integrations' })
  })

  it('shows the empty state when nothing matches', () => {
    expect(run('?q=zzz')).toMatchObject({ visible: [], empty: true })
  })
})

describe('luminance', () => {
  it('spans black to white', () => {
    expect(luminance('#000000')).toBe(0)
    expect(luminance('#FFFFFF')).toBeCloseTo(1)
    expect(luminance('#FFE01B')).toBeGreaterThan(0.6)
    expect(luminance('#4A154B')).toBeLessThan(0.1)
  })
})
