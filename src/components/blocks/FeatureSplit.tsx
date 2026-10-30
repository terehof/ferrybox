import { Check } from 'lucide-react'

import { CtaButtons } from '@/components/ui/CtaButtons'
import { cn } from '@/lib/cn'
import type { BlockOf } from '@/sanity/types'

import { BlockMedia } from './BlockMedia'
import { BlockSection } from './BlockSection'

export function FeatureSplit({ block }: { block: BlockOf<'featureSplit'> }) {
  return (
    <BlockSection block={block}>
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className={cn('flex flex-col items-start gap-5', block.reverse && 'lg:order-2')}>
          {block.eyebrow && (
            <p className="text-small font-semibold tracking-wide text-accent uppercase">
              {block.eyebrow}
            </p>
          )}
          <h2 className="text-h2">{block.heading}</h2>
          {block.text && <p className="text-fg-muted">{block.text}</p>}
          {block.bullets && block.bullets.length > 0 && (
            <ul className="flex flex-col gap-3">
              {block.bullets.map((bullet) => (
                <li key={bullet} className="flex gap-3">
                  <Check
                    aria-hidden
                    className="mt-1 size-5 shrink-0 text-success"
                    strokeWidth={2}
                  />
                  {bullet}
                </li>
              ))}
            </ul>
          )}
          {block.cta && <CtaButtons ctas={[block.cta]} />}
        </div>
        <BlockMedia media={block.media} sizes="(min-width: 1024px) 50vw, 100vw" />
      </div>
    </BlockSection>
  )
}
