import { isProductMock, ProductMock } from '@/components/mocks/ProductMock'
import { SanityImage } from '@/components/ui/SanityImage'
import type { ImageValue } from '@/sanity/image'

interface MediaValue {
  kind?: string | null
  productMock?: string | null
  image?: ImageValue | null
}

export function BlockMedia({
  media,
  sizes,
  priority = false,
}: {
  media: MediaValue | null | undefined
  sizes: string
  priority?: boolean
}) {
  if (media?.kind === 'image') {
    return (
      <SanityImage
        image={media.image}
        sizes={sizes}
        priority={priority}
        className="w-full rounded-media"
      />
    )
  }
  if (media?.productMock && isProductMock(media.productMock)) {
    return <ProductMock name={media.productMock} eager={priority} />
  }
  return null
}
