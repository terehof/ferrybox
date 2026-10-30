import type { BlockOf } from '@/sanity/types'

import { BlockSection } from './BlockSection'

export function Stats({ block }: { block: BlockOf<'stats'> }) {
  return (
    <BlockSection block={block}>
      {block.heading && <h2 className="mb-12 max-w-2xl text-h2">{block.heading}</h2>}
      <dl className="grid grid-cols-2 gap-x-8 gap-y-10 lg:grid-cols-4">
        {block.items.map((stat) => (
          <div
            key={stat._key}
            className="flex flex-col-reverse justify-end gap-2 border-t border-border pt-6"
          >
            <dt className="text-fg-muted">{stat.label}</dt>
            <dd className="font-display text-h2 font-semibold tabular-nums">{stat.value}</dd>
          </div>
        ))}
      </dl>
      {block.footnote && <p className="mt-10 text-small text-fg-muted">{block.footnote}</p>}
    </BlockSection>
  )
}
