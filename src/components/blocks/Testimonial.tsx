import { SanityImage } from '@/components/ui/SanityImage'
import type { BlockOf } from '@/sanity/types'

import { BlockSection } from './BlockSection'

export function Testimonial({ block }: { block: BlockOf<'testimonialBlock'> }) {
  const { testimonial } = block
  return (
    <BlockSection block={block}>
      <figure className="mx-auto flex max-w-3xl flex-col items-center gap-8 text-center">
        <blockquote className="font-display text-h3 leading-snug text-balance">
          <p>&ldquo;{testimonial.quote}&rdquo;</p>
        </blockquote>
        <figcaption className="flex items-center gap-4 text-left">
          <SanityImage
            image={{ ...testimonial.avatar, decorative: true }}
            sizes="56px"
            aspect={1}
            className="size-14 rounded-full object-cover"
          />
          <div>
            <p className="font-semibold">{testimonial.personName}</p>
            <p className="text-small text-fg-muted">
              {testimonial.personRole}
              {testimonial.company && `, ${testimonial.company.companyName}`}
            </p>
          </div>
        </figcaption>
      </figure>
    </BlockSection>
  )
}
