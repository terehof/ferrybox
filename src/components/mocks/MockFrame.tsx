import { Lock } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

/**
 * Browser-window chrome around a product mock. Mocks are decorative (aria-hidden): the copy
 * next to them carries the message. Sizes inside are in px on purpose – a mock is a picture of
 * a UI at a fixed zoom, and the container query hides the sidebar when it gets narrow.
 */
export interface MockProps {
  eager?: boolean | undefined
}

export function MockFrame({
  url,
  children,
  className,
  eager = false,
}: {
  url: string
  children: ReactNode
  className?: string
  /** Rendered above the fold: skip `content-visibility: auto`. */
  eager?: boolean | undefined
}) {
  return (
    <div
      aria-hidden
      data-eager={eager || undefined}
      className={cn(
        'product-mock @container w-full overflow-hidden rounded-media border border-border bg-bg text-[13px] leading-snug text-fg shadow-float select-none',
        className,
      )}
    >
      <div className="flex items-center gap-3 border-b border-border bg-surface px-4 py-2.5">
        <div className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-fg/15" />
          <span className="size-2.5 rounded-full bg-fg/15" />
          <span className="size-2.5 rounded-full bg-fg/15" />
        </div>
        <div className="mx-auto flex max-w-[70%] min-w-0 items-center gap-1.5 rounded-full bg-fg/5 px-3 py-1 text-[11px] text-fg-muted">
          <Lock className="size-3 shrink-0" strokeWidth={2} />
          <span className="truncate">{url}</span>
        </div>
        <div className="w-[42px]" />
      </div>
      {children}
    </div>
  )
}

/** The agency's own mark in its portal – the "your brand, not ours" point. */
export function AgencyMark() {
  return (
    <span className="flex items-center gap-2 font-display text-[14px] font-semibold tracking-tight">
      <span className="grid size-6 place-items-center rounded-[6px] bg-fg text-[11px] text-bg">
        N
      </span>
      Northfold
    </span>
  )
}

const AVATAR_TONES = {
  signal: 'bg-signal-500/20 text-accent',
  seaglass: 'bg-seaglass-500/20 text-success',
  ink: 'bg-fg/10 text-fg',
} as const

export function Avatar({
  initials,
  tone = 'ink',
  className,
}: {
  initials: string
  tone?: keyof typeof AVATAR_TONES
  className?: string
}) {
  return (
    <span
      className={cn(
        'grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-semibold',
        AVATAR_TONES[tone],
        className,
      )}
    >
      {initials}
    </span>
  )
}

const STATUS = {
  approved: 'bg-success/12 text-success',
  review: 'bg-fg/6 text-fg-muted',
  changes: 'bg-accent/10 text-accent',
  paid: 'bg-success/12 text-success',
} as const

export function Status({
  tone,
  children,
  className,
}: {
  tone: keyof typeof STATUS
  children: ReactNode
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium whitespace-nowrap',
        STATUS[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

/**
 * A client's design, drawn with shapes: a landing page for "Lumen", the fictional skincare
 * brand in every mock. Fixed palette colours, like a screenshot would have.
 */
export function Artwork({ className }: { className?: string }) {
  return (
    <div className={cn('relative overflow-hidden rounded-[10px] bg-paper-50', className)}>
      <div className="flex items-center justify-between px-[6%] pt-[5%]">
        <span className="h-[6px] w-[18%] rounded-full bg-ink-900" />
        <span className="flex gap-[6px]">
          <span className="h-[4px] w-6 rounded-full bg-slate-300" />
          <span className="h-[4px] w-6 rounded-full bg-slate-300" />
          <span className="h-[4px] w-6 rounded-full bg-slate-300" />
        </span>
      </div>
      <div className="grid grid-cols-[1.1fr_1fr] items-center gap-[6%] px-[6%] py-[8%]">
        <div className="space-y-[8px]">
          <span className="block h-[10px] w-[90%] rounded-full bg-ink-900" />
          <span className="block h-[10px] w-[70%] rounded-full bg-ink-900" />
          <span className="block h-[5px] w-[80%] rounded-full bg-slate-300" />
          <span className="block h-[5px] w-[60%] rounded-full bg-slate-300" />
          <span className="mt-[12px] block h-[14px] w-[38%] rounded-[4px] bg-signal-500" />
        </div>
        <div className="relative aspect-square overflow-hidden rounded-[8px] bg-seaglass-500/25">
          <span className="absolute -right-[10%] -bottom-[15%] size-[75%] rounded-full bg-seaglass-500/60" />
          <span className="absolute top-[18%] left-[22%] h-[55%] w-[22%] rounded-[6px] bg-white/90" />
          <span className="absolute top-[30%] left-[50%] h-[42%] w-[18%] rounded-[6px] bg-signal-400/80" />
        </div>
      </div>
    </div>
  )
}
