import { CtaButtons } from '@/components/ui/CtaButtons'
import { cn } from '@/lib/cn'
import type { BlockOf } from '@/sanity/types'

import { BlockMedia } from './BlockMedia'
import { BlockSection } from './BlockSection'

export function Hero({ block }: { block: BlockOf<'hero'> }) {
  const split = block.variant !== 'centered' && Boolean(block.media)
  return (
    <BlockSection block={block} reveal={false} className="pt-12 lg:pt-20">
      <div
        className={cn(
          'grid grid-cols-1 items-center gap-12',
          split && 'lg:grid-cols-[0.9fr_1.1fr]',
        )}
      >
        <div
          className={cn(
            'flex flex-col gap-6',
            split ? 'items-start' : 'mx-auto max-w-3xl items-center text-center',
          )}
        >
          {block.eyebrow && (
            <p className="text-small font-semibold tracking-wide text-accent uppercase">
              {block.eyebrow}
            </p>
          )}
          <h1 className="text-h1">{block.heading}</h1>
          {block.subheading && (
            <p className="max-w-prose text-lg text-fg-muted">{block.subheading}</p>
          )}
          <CtaButtons ctas={block.ctas} className={cn(!split && 'justify-center')} />
          {block.note && <p className="text-small text-fg-muted">{block.note}</p>}
        </div>
        {block.media && (
          <div className={cn(!split && 'mx-auto w-full max-w-4xl')}>
            <BlockMedia
              media={block.media}
              priority
              sizes={split ? '(min-width: 1024px) 50vw, 100vw' : '(min-width: 1024px) 56rem, 100vw'}
            />
          </div>
        )}
      </div>
    </BlockSection>
  )
}
