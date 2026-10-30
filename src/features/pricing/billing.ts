import type { Billing } from './calculate'

/*
 * The billing choice lives on <html data-billing>, so the server-rendered price table,
 * the toggle and the calculator all read one source, and CSS (the `billing-monthly`
 * variant) shows the matching prices with no price data in JS. Without JS the attribute
 * is never set: annual prices show and the toggle stays hidden (`billing-ready`).
 */

export const BILLING_PARAM = 'billing'

export function isBilling(value: unknown): value is Billing {
  return value === 'monthly' || value === 'annual'
}

/** Runs inline before the table paints, so a shared `?billing=monthly` link never flips. */
export function billingScript(defaultBilling: Billing) {
  return `(function(d){var e=document.documentElement,b=new URLSearchParams(location.search).get('${BILLING_PARAM}');e.dataset.billingDefault=d;e.dataset.billing=b==='monthly'||b==='annual'?b:d})('${defaultBilling}')`
}
