import type { ComponentProps } from 'react'

import { cn } from '@/lib/cn'

type CardProps = ComponentProps<'div'> & {
  /** Hover state for cards that wrap a single link (the link should cover the card). */
  interactive?: boolean
}

export function Card({ interactive = false, className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'relative rounded-card border border-border bg-surface p-6',
        interactive && 'transition-colors duration-200 hover:border-fg-muted',
        className,
      )}
      {...props}
    />
  )
}
