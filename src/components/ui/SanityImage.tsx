import type { ComponentProps } from 'react'

import { imageDimensions, urlFor, type ImageValue } from '@/sanity/image'

const WIDTHS = [64, 128, 320, 480, 640, 800, 1080, 1280, 1600, 2000]

type SanityImageProps = Omit<
  ComponentProps<'img'>,
  'src' | 'srcSet' | 'alt' | 'width' | 'height'
> & {
  image: ImageValue | null | undefined
  /** Layout width hint for the browser, e.g. "(min-width: 1024px) 50vw, 100vw". */
  sizes: string
  /** Crop to this aspect ratio (width / height). */
  aspect?: number
  /** The LCP image: load eagerly with high priority. */
  priority?: boolean
}

/**
 * A responsive image from the Sanity CDN: srcset with format negotiation, intrinsic size from
 * the asset ref (no layout shift), lazy by default. Plain <img> – the CDN does the resizing,
 * so next/image's optimizer would only add a hop.
 */
export function SanityImage({
  image,
  sizes,
  aspect,
  priority = false,
  ...props
}: SanityImageProps) {
  const asset = image?.asset
  if (!asset) return null
  const source = { ...image, asset }
  const original = imageDimensions(asset._ref)
  const width = original.width
  const height = aspect ? Math.round(width / aspect) : original.height
  const alt = image.decorative ? '' : (image.alt ?? '')

  if (original.svg) {
    // eslint-disable-next-line @next/next/no-img-element -- SVGs are served as-is
    return <img src={urlFor(source).url()} alt={alt} width={width} height={height} {...props} />
  }

  const url = (w: number) => {
    const sized = urlFor(source).width(w).quality(75)
    return (aspect ? sized.height(Math.round(w / aspect)).fit('crop') : sized).url()
  }
  const widths = WIDTHS.filter((w) => w < width).concat(Math.min(width, 2400))

  return (
    // eslint-disable-next-line @next/next/no-img-element -- see above
    <img
      src={url(Math.min(width, 1280))}
      srcSet={widths.map((w) => `${url(w)} ${w.toString()}w`).join(', ')}
      sizes={sizes}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      {...(priority && { fetchPriority: 'high' as const })}
      {...props}
    />
  )
}
