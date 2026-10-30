import { CircleCheck, MessageSquare } from 'lucide-react'

import { cn } from '@/lib/cn'

export type ProductMockName = 'portal' | 'review' | 'approvals' | 'invoice'

const LABELS: Record<ProductMockName, string> = {
  portal: 'Client portal',
  review: 'Review',
  approvals: 'Approvals',
  invoice: 'Invoice',
}

/**
 * Stand-in frame for the HTML product mock-ups (task 7 replaces the body with the real
 * portal, review, approvals and invoice screens). Decorative: the copy next to it says it all.
 */
export function ProductMock({ name, className }: { name: ProductMockName; className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        'aspect-[4/3] w-full overflow-hidden rounded-media border border-border bg-surface shadow-float',
        className,
      )}
    >
      <div className="flex items-center gap-1.5 border-b border-border px-4 py-3">
        <span className="size-2.5 rounded-full bg-fg/15" />
        <span className="size-2.5 rounded-full bg-fg/15" />
        <span className="size-2.5 rounded-full bg-fg/15" />
        <span className="ml-3 text-small text-fg-muted">{LABELS[name]}</span>
      </div>
      <div className="grid grid-cols-[1fr_2fr] gap-4 p-5">
        <div className="space-y-2.5">
          {[70, 55, 80, 45].map((width) => (
            <div
              key={width}
              className="h-2.5 rounded-full bg-fg/10"
              style={{ width: `${width.toString()}%` }}
            />
          ))}
        </div>
        <div className="space-y-3">
          <div className="aspect-video rounded-card bg-fg/5" />
          <div className="flex items-center gap-2 text-small text-fg-muted">
            <MessageSquare className="size-4" strokeWidth={1.75} /> 3 comments
            <span className="ml-auto inline-flex items-center gap-1 text-success">
              <CircleCheck className="size-4" strokeWidth={1.75} /> Approved
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
