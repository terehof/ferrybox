'use client'
// Client: a keyboard-operable radio group that writes the shared billing state.

import { useEffect, useRef, type KeyboardEvent } from 'react'

import { cn } from '@/lib/cn'

import { BILLING_PARAM, isBilling } from './billing'
import type { Billing } from './calculate'
import { useBilling } from './use-billing'

const OPTIONS: { value: Billing; label: string }[] = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'annual', label: 'Annual' },
]

export function BillingToggle({
  defaultBilling,
  savingPercent,
}: {
  defaultBilling: Billing
  savingPercent: number
}) {
  const [billing, setBilling] = useBilling(defaultBilling)
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  // The inline script doesn't run after a client-side navigation, so sync from the URL here
  // too, and drop the attribute on the way out.
  useEffect(() => {
    const root = document.documentElement
    if (!root.dataset.billing) {
      const param = new URLSearchParams(window.location.search).get(BILLING_PARAM)
      root.dataset.billing = isBilling(param) ? param : defaultBilling
    }
    return () => {
      delete root.dataset.billing
    }
  }, [defaultBilling])

  function onKeyDown(event: KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
    if (!step) return
    event.preventDefault()
    const index = OPTIONS.findIndex((option) => option.value === billing)
    const next = (index + step + OPTIONS.length) % OPTIONS.length
    const option = OPTIONS[next]
    if (!option) return
    setBilling(option.value)
    refs.current[next]?.focus()
  }

  return (
    <div
      role="radiogroup"
      aria-label="Billing period"
      onKeyDown={onKeyDown}
      className="hidden items-center gap-1 rounded-full border border-border bg-surface p-1 billing-ready:inline-flex"
    >
      {OPTIONS.map((option, index) => {
        const checked = billing === option.value
        return (
          <button
            key={option.value}
            ref={(node) => {
              refs.current[index] = node
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            onClick={() => {
              setBilling(option.value)
            }}
            className={cn(
              'inline-flex h-9 items-center gap-2 rounded-full px-4 text-small font-medium transition-colors duration-200',
              checked ? 'bg-fg text-bg' : 'text-fg-muted hover:text-fg',
            )}
          >
            {option.label}
            {option.value === 'annual' && savingPercent > 0 && (
              <span
                className={cn(
                  'rounded-full px-2 py-0.5 text-[0.75rem] font-semibold',
                  checked ? 'bg-bg/15 text-bg' : 'bg-accent/10 text-accent',
                )}
              >
                Save {savingPercent}%
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
