import { CtaButtons } from '@/components/ui/CtaButtons'
import type { BlockOf } from '@/sanity/types'

import { BlockSection } from './BlockSection'

export function CtaBanner({ block }: { block: BlockOf<'ctaBanner'> }) {
  return (
    <BlockSection block={block}>
      <div className="flex flex-col items-start gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <h2 className="text-h2">{block.heading}</h2>
          {block.text && <p className="mt-4 text-fg-muted">{block.text}</p>}
        </div>
        <CtaButtons ctas={block.ctas} />
      </div>
    </BlockSection>
  )
}
