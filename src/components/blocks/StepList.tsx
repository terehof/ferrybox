import type { BlockOf } from '@/sanity/types'

import { BlockSection } from './BlockSection'

export function StepList({ block }: { block: BlockOf<'stepList'> }) {
  return (
    <BlockSection block={block}>
      {block.heading && <h2 className="mb-12 max-w-2xl text-h2">{block.heading}</h2>}
      <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
        {block.steps.map((step, index) => (
          <li key={step._key} className="flex flex-col gap-3 border-t border-border pt-5">
            <span aria-hidden className="font-mono text-small text-accent">
              {String(index + 1).padStart(2, '0')}
            </span>
            <h3 className="font-sans text-lg font-semibold">{step.title}</h3>
            {step.text && <p className="text-fg-muted">{step.text}</p>}
          </li>
        ))}
      </ol>
    </BlockSection>
  )
}
