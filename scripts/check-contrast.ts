// Reads src/styles/tokens.css and resolves the semantic colours of each theme to hex,
// so contrast can be checked against the real token file instead of a copy of it.

export type Theme = 'light' | 'dark'
export type ThemeColors = Record<string, string>

const HEX = /^#[0-9a-f]{6}$/i

function declarations(block: string): Map<string, string> {
  const result = new Map<string, string>()
  for (const match of block.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    const [, name, value] = match
    if (name && value) result.set(name, value.trim())
  }
  return result
}

function blockBody(css: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = new RegExp(`(?:^|\\n)${escaped}\\s*\\{([^}]*)\\}`).exec(css)
  if (!match?.[1]) throw new Error(`No "${selector}" block in tokens.css`)
  return match[1]
}

export function parseTokens(css: string): Record<Theme, ThemeColors> {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const palette = declarations(blockBody(withoutComments, '@theme'))
  const light = declarations(blockBody(withoutComments, ':root'))
  const dark = new Map([...light, ...declarations(blockBody(withoutComments, '.dark'))])

  const resolve = (vars: Map<string, string>): ThemeColors => {
    const colors: ThemeColors = {}
    for (const [name, value] of vars) {
      const ref = /^var\((--color-[\w-]+)\)$/.exec(value)?.[1]
      const hex = ref ? palette.get(ref) : value
      if (hex && HEX.test(hex)) colors[name.slice(2)] = hex.toLowerCase()
    }
    return colors
  }

  return { light: resolve(light), dark: resolve(dark) }
}

function channel(value: number): number {
  const c = value / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

export function relativeLuminance(hex: string): number {
  const n = Number.parseInt(hex.slice(1), 16)
  return (
    0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255)
  )
}

/** WCAG 2.x contrast ratio, 1–21. */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x) as [
    number,
    number,
  ]
  return (hi + 0.05) / (lo + 0.05)
}
