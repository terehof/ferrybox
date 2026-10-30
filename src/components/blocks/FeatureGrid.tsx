import { FeatureIcon } from '@/components/ui/FeatureIcon'
import { cn } from '@/lib/cn'
import type { BlockOf } from '@/sanity/types'

import { BlockSection } from './BlockSection'

const COLUMNS = {
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-2 lg:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
} as const

export function FeatureGrid({ block }: { block: BlockOf<'featureGrid'> }) {
  const columns = block.columns ?? 3
  const compact = columns === 4
  return (
    <BlockSection block={block}>
      {(Boolean(block.heading) || Boolean(block.intro)) && (
        <div className="mb-12 max-w-2xl">
          {block.heading && <h2 className="text-h2">{block.heading}</h2>}
          {block.intro && <p className="mt-4 text-fg-muted">{block.intro}</p>}
        </div>
      )}
      <ul className={cn('grid gap-x-8 gap-y-10', COLUMNS[columns])}>
        {block.items.map((item) => (
          <li key={item._key} className="flex flex-col gap-3">
            <span
              className={cn(
                'inline-flex items-center justify-center rounded-control border border-border bg-surface text-accent',
                compact ? 'size-9' : 'size-11',
              )}
            >
              <FeatureIcon name={item.icon} className={compact ? 'size-4' : 'size-5'} />
            </span>
            <h3 className={cn('font-sans font-semibold', compact ? 'text-body' : 'text-lg')}>
              {item.title}
            </h3>
            <p className={cn('text-fg-muted', compact && 'text-small')}>{item.text}</p>
          </li>
        ))}
      </ul>
    </BlockSection>
  )
}
