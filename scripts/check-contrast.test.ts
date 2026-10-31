import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { contrastRatio, parseTokens, type Theme } from './check-contrast'

const css = readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8')
const themes = parseTokens(css)

// [foreground, background, minimum ratio]. 4.5 = AA body text, 3 = UI components and focus.
const pairs: [string, string, number][] = [
  ['text', 'bg', 4.5],
  ['text', 'surface', 4.5],
  ['text-muted', 'bg', 4.5],
  ['text-muted', 'surface', 4.5],
  ['accent', 'bg', 4.5],
  ['accent', 'surface', 4.5],
  ['success', 'bg', 4.5],
  ['success', 'surface', 4.5],
  ['danger', 'bg', 4.5],
  ['danger', 'surface', 4.5],
  ['cta-text', 'cta-bg', 4.5],
  ['cta-text', 'cta-bg-hover', 4.5],
  ['focus-ring', 'bg', 3],
  ['focus-ring', 'surface', 3],
]

describe('contrastRatio', () => {
  it('matches known WCAG values', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5)
    expect(contrastRatio('#ffffff', '#ffffff')).toBe(1)
  })
})

describe.each(['light', 'dark'] as Theme[])('%s theme tokens', (theme) => {
  const colors = themes[theme]

  it.each(pairs)('%s on %s ≥ %d:1', (fg, bg, min) => {
    const fgHex = colors[fg]
    const bgHex = colors[bg]
    expect(fgHex, `--${fg} is missing`).toBeDefined()
    expect(bgHex, `--${bg} is missing`).toBeDefined()
    expect(contrastRatio(fgHex ?? '', bgHex ?? '')).toBeGreaterThanOrEqual(min)
  })
})
