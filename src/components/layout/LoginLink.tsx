'use client' // Tracks hover/focus so Escape can dismiss the note (WCAG 1.4.13); positioning is CSS.

import { useEffect, useId, useState } from 'react'

import { buttonVariants } from '@/components/ui/button-variants'
import { LOGIN_NOTE } from '@/config/site'
import { cn } from '@/lib/cn'

// A button, not a link: there's nowhere to go, and a dead href="#" would jump to the top.
// Radix Tooltip would pull in floating-ui (~10 KB) for one fixed-position note.
export function LoginLink() {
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
        className={buttonVariants({ variant: 'ghost', size: 'sm' })}
      >
        Log in
      </button>
      <span
        id={id}
        role="tooltip"
        className={cn(
          'absolute top-full right-0 z-50 mt-1.5 rounded-control bg-fg px-3 py-1.5 text-small whitespace-nowrap text-bg shadow-float transition-opacity duration-150',
          open ? 'visible opacity-100' : 'invisible opacity-0',
        )}
      >
        {LOGIN_NOTE}
      </span>
    </span>
  )
}
