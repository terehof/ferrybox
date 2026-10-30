'use client'
// Client-only: subscribes to <html data-billing> and writes it back with the URL.

import { useCallback, useSyncExternalStore } from 'react'

import { BILLING_PARAM, isBilling } from './billing'
import type { Billing } from './calculate'

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-billing'],
  })
  return () => {
    observer.disconnect()
  }
}

export function readBilling(fallback: Billing): Billing {
  const value = document.documentElement.dataset.billing
  return isBilling(value) ? value : fallback
}

/** Sets the attribute and mirrors it to the URL – the default billing has no param. */
export function writeBilling(billing: Billing, defaultBilling: Billing) {
  document.documentElement.dataset.billing = billing
  const url = new URL(window.location.href)
  if (billing === defaultBilling) url.searchParams.delete(BILLING_PARAM)
  else url.searchParams.set(BILLING_PARAM, billing)
  window.history.replaceState(window.history.state, '', url)
}

export function useBilling(defaultBilling: Billing) {
  const billing = useSyncExternalStore(
    subscribe,
    () => readBilling(defaultBilling),
    () => defaultBilling,
  )
  const setBilling = useCallback(
    (next: Billing) => {
      writeBilling(next, defaultBilling)
    },
    [defaultBilling],
  )
  return [billing, setBilling] as const
}
