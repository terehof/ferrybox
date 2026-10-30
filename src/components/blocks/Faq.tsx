import { Plus } from 'lucide-react'

import { RichText } from '@/components/portable-text/RichText'
import type { BlockOf } from '@/sanity/types'

import { BlockSection } from './BlockSection'

/** Native <details> – keyboard and screen-reader support for free, no client JS. */
export function Faq({ block }: { block: BlockOf<'faq'> }) {
  return (
    <BlockSection block={block}>
      <div className="grid gap-10 lg:grid-cols-[1fr_2fr]">
        <h2 className="text-h2">{block.heading ?? 'Questions'}</h2>
        <div className="divide-y divide-border border-y border-border">
          {block.items.map((item) => (
            <details key={item._key} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-medium [&::-webkit-details-marker]:hidden">
                {item.question}
                <Plus
                  aria-hidden
                  className="size-5 shrink-0 text-fg-muted transition-transform duration-200 group-open:rotate-45"
                  strokeWidth={1.75}
                />
              </summary>
              <RichText value={item.answer} simple className="pb-6 text-fg-muted" />
            </details>
          ))}
        </div>
      </div>
    </BlockSection>
  )
}
