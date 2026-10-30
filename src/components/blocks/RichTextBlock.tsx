import { RichText } from '@/components/portable-text/RichText'
import { cn } from '@/lib/cn'
import type { BlockOf } from '@/sanity/types'

import { BlockSection } from './BlockSection'

export function RichTextBlock({ block }: { block: BlockOf<'richText'> }) {
  return (
    <BlockSection block={block}>
      <RichText
        value={block.body}
        className={cn(block.width === 'wide' ? 'max-w-4xl' : 'max-w-prose')}
      />
    </BlockSection>
  )
}
