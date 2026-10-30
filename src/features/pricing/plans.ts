import type { PricingPlan } from '@/sanity/types'

import type { PaidPlan, PlanPrices } from './calculate'

export const PAID_PLANS = ['studio', 'agency'] as const satisfies readonly PaidPlan[]

const toCents = (dollars: number | null) => Math.round((dollars ?? 0) * 100)

/** Calculator prices from the Sanity plans; null when Studio or Agency is missing or custom. */
export function toPlanPrices(plans: PricingPlan[]): PlanPrices | null {
  const entries = PAID_PLANS.map((slug) => {
    const plan = plans.find((candidate) => candidate.slug === slug)
    if (!plan || plan.isCustom) return null
    return [
      slug,
      {
        monthlyCents: toCents(plan.priceMonthly),
        annualCents: toCents(plan.priceAnnual),
        minSeats: plan.minSeats,
      },
    ] as const
  })
  if (entries.some((entry) => entry === null)) return null
  return Object.fromEntries(entries as NonNullable<(typeof entries)[number]>[]) as PlanPrices
}

/** The best annual discount across paid plans, as a whole percent – the "Save 20%" badge. */
export function annualSavingPercent(plans: PricingPlan[]) {
  const percents = plans.flatMap((plan) =>
    !plan.isCustom && plan.priceMonthly && plan.priceAnnual
      ? [Math.round((1 - plan.priceAnnual / plan.priceMonthly) * 100)]
      : [],
  )
  return percents.length ? Math.max(...percents) : 0
}
