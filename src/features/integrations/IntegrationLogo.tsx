import { cacheLife } from 'next/cache'

import { cn } from '@/lib/cn'
import { urlFor, type ImageValue } from '@/sanity/image'

// Integration logos are single-colour (black) SVGs. Decorative everywhere: the integration's
// name is always next to the logo.

const url = (logo: ImageValue) => (logo.asset ? urlFor({ ...logo, asset: logo.asset }).url() : null)

/** Mono logo for cards and grids: a plain cached <img>, inverted for dark backgrounds. */
export function IntegrationLogo({ logo, className }: { logo: ImageValue; className?: string }) {
  const src = url(logo)
  if (!src) return null
  return (
    // eslint-disable-next-line @next/next/no-img-element -- SVGs are served as-is
    <img
      src={src}
      alt=""
      width={24}
      height={24}
      loading="lazy"
      decoding="async"
      className={cn('shrink-0 dark:invert', className)}
    />
  )
}

/** Asset URLs are content-hashed, so a fetched file never changes. */
async function getSvg(src: string) {
  'use cache'
  cacheLife('max')
  const response = await fetch(src)
  if (!response.ok) throw new Error(`Logo ${src} returned ${String(response.status)}`)
  return response.text()
}

/**
 * The logo inlined in a brand colour (`fill` cascades into the paths). Inline rather than a CSS
 * mask: a cross-origin mask needs CORS, which the Sanity CDN only grants to listed origins.
 */
export async function BrandLogo({
  logo,
  color,
  className,
}: {
  logo: ImageValue
  color: string
  className?: string
}) {
  const src = url(logo)
  if (!src) return null
  const svg = (await getSvg(src))
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<svg\b/, '<svg width="100%" height="100%" aria-hidden="true" focusable="false"')
  return (
    <span
      className={cn('block shrink-0', className)}
      style={{ fill: color }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}

/** Relative luminance of a #RRGGBB colour, 0 (black) to 1 (white). */
export function luminance(hex: string): number {
  const channels = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  const [r = 0, g = 0, b = 0] = channels
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
