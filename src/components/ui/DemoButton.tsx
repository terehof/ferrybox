'use client' // Tracks hover/focus so Escape can dismiss the note (WCAG 1.4.13); positioning is CSS.

import { useEffect, useId, useState, type ReactNode } from 'react'

import { cn } from '@/lib/cn'

import { buttonVariants, type ButtonStyleProps } from './button-variants'

/**
 * A control for something the demo site doesn't have (the app, the docs): it explains itself
 * in a tooltip instead of linking anywhere. A button, not a link: a dead href="#" would jump
 * to the top. Radix Tooltip would pull in floating-ui (~10 KB) for one fixed-position note.
 */
export function DemoButton({
  children,
  note,
  align = 'right',
  className,
  ...style
}: ButtonStyleProps & {
  children: ReactNode
  note: string
  /** Which edge of the button the note lines up with. */
  align?: 'left' | 'right'
  className?: string
}) {
  const id = useId()
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const open = (hovered || focused) && !dismissed

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDismissed(true)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <span
      className="relative inline-flex"
      onPointerEnter={() => {
        setHovered(true)
      }}
      onPointerLeave={() => {
        setHovered(false)
        setDismissed(false)
      }}
    >
      <button
        type="button"
        aria-describedby={id}
        onFocus={() => {
          setFocused(true)
        }}
        onBlur={() => {
          setFocused(false)
          setDismissed(false)
        }}
        className={cn(buttonVariants(style), className)}
      >
        {children}
      </button>
      <span
        id={id}
        role="tooltip"
        className={cn(
          'absolute top-full z-50 mt-1.5 rounded-control bg-fg px-3 py-1.5 text-small whitespace-nowrap text-bg shadow-float transition-opacity duration-150',
          align === 'right' ? 'right-0' : 'left-0',
          open ? 'visible opacity-100' : 'invisible opacity-0',
        )}
      >
        {note}
      </span>
    </span>
  )
}
