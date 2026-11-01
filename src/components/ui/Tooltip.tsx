'use client'
// Client: Escape has to dismiss the tooltip while hover/focus would keep it open.

import { Info } from 'lucide-react'
import { useId, useState } from 'react'

import { cn } from '@/lib/cn'

/** An info button whose text shows on hover and focus, and is its accessible description. */
export function Tooltip({ label, children }: { label: string; children: string }) {
  const id = useId()
  const [dismissed, setDismissed] = useState(false)
  const reset = () => {
    setDismissed(false)
  }

  return (
    <span className="group/tip relative inline-flex align-middle" onMouseLeave={reset}>
      <button
        type="button"
        aria-label={label}
        aria-describedby={id}
        onBlur={reset}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setDismissed(true)
        }}
        className="inline-flex size-6 items-center justify-center rounded-full text-fg-muted hover:text-fg"
      >
        <Info aria-hidden className="size-4" strokeWidth={1.75} />
      </button>
      <span
        id={id}
        role="tooltip"
        className={cn(
          'pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 w-60 -translate-x-1/2 rounded-control bg-fg px-3 py-2 text-left text-small font-normal text-bg opacity-0 shadow-float transition-opacity duration-200',
          !dismissed && 'group-focus-within/tip:opacity-100 group-hover/tip:opacity-100',
        )}
      >
        {children}
      </span>
    </span>
  )
}
