import { createImageUrlBuilder } from '@sanity/image-url'

import { env } from '@/lib/env'

export interface ImageValue {
  asset?: { _ref: string } | null
  alt?: string | null
  decorative?: boolean | null
  caption?: string | null
  hotspot?: { x?: number; y?: number } | null
  crop?: { top?: number; bottom?: number; left?: number; right?: number } | null
}

const builder = createImageUrlBuilder({
  projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: env.NEXT_PUBLIC_SANITY_DATASET,
})

export const urlFor = (image: ImageValue & { asset: { _ref: string } }) =>
  builder.image(image).auto('format')

/** A fixed PNG – for share images and OG cards, where the reader may not handle WebP/AVIF. */
export const pngUrlFor = (image: ImageValue & { asset: { _ref: string } }) =>
  builder.image(image).format('png')

/** Asset refs carry the original size: image-<hash>-<width>x<height>-<ext>. */
export function imageDimensions(ref: string): { width: number; height: number; svg: boolean } {
  const match = /^image-[a-f0-9]+-(\d+)x(\d+)-(\w+)$/.exec(ref)
  if (!match) throw new Error(`Not an image asset ref: ${ref}`)
  return { width: Number(match[1]), height: Number(match[2]), svg: match[3] === 'svg' }
}
