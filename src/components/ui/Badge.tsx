import type { ComponentProps } from 'react'

import { cn } from '@/lib/cn'

const tones = {
  neutral: 'border-border text-fg-muted',
  accent: 'border-accent/30 text-accent',
  success: 'border-success/30 text-success',
} as const

type BadgeProps = ComponentProps<'span'> & { tone?: keyof typeof tones }

export function Badge({ tone = 'neutral', className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-small font-medium',
        tones[tone],
        className,
      )}
      {...props}
    />
  )
}
