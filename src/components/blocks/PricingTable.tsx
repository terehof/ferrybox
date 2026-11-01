import { Check } from 'lucide-react'

import { ButtonLink } from '@/components/ui/Button'
import { BillingToggle } from '@/features/pricing/BillingToggle'
import { billingScript, isBilling } from '@/features/pricing/billing'
import { annualSavingPercent } from '@/features/pricing/plans'
import { cn } from '@/lib/cn'
import { formatUsd } from '@/lib/format'
import { resolveHref } from '@/sanity/links'
import { getPricing } from '@/sanity/fetch'
import type { BlockOf, PricingPlan } from '@/sanity/types'

import { BlockSection } from './BlockSection'

/** Both prices are in the HTML; the `billing-monthly` variant decides which one shows. */
function Price({ plan }: { plan: PricingPlan }) {
  if (plan.isCustom) {
    return (
      <>
        <p className="font-display text-h2 leading-none">Custom</p>
        <p className="mt-2 text-small text-fg-muted">Volume pricing and an annual contract</p>
      </>
    )
  }
  const monthly = Math.round((plan.priceMonthly ?? 0) * 100)
  const annual = Math.round((plan.priceAnnual ?? 0) * 100)
  if (!monthly) {
    return (
      <>
        <p className="font-display text-h2 leading-none">$0</p>
        <p className="mt-2 text-small text-fg-muted">Free forever</p>
      </>
    )
  }
  return (
    <>
      <p className="flex items-baseline gap-1.5">
        <span className="font-display text-h2 leading-none">
          <span className="billing-monthly:hidden">{formatUsd(annual, { whole: true })}</span>
          <span className="hidden billing-monthly:inline">
            {formatUsd(monthly, { whole: true })}
          </span>
        </span>
        <span className="text-small text-fg-muted">per seat / month</span>
      </p>
      <p className="mt-2 text-small text-fg-muted">
        <span className="billing-monthly:hidden">billed annually</span>
        <span className="hidden billing-monthly:inline">billed monthly</span>
        {plan.minSeats > 1 && ` · from ${plan.minSeats} seats`}
      </p>
    </>
  )
}

export async function PricingTable({ block }: { block: BlockOf<'pricingTable'> }) {
  const { plans } = await getPricing()
  const defaultBilling = isBilling(block.defaultBilling) ? block.defaultBilling : 'annual'
  // Plan names sit under the block heading, or straight under the page's h1 when there is none.
  const PlanHeading = block.heading ? 'h3' : 'h2'

  return (
    <BlockSection block={block} className="pt-0">
      <script dangerouslySetInnerHTML={{ __html: billingScript(defaultBilling) }} />
      {block.heading && <h2 className="mb-8 text-center text-h2">{block.heading}</h2>}
      <div className="mb-10 flex justify-center">
        <BillingToggle defaultBilling={defaultBilling} savingPercent={annualSavingPercent(plans)} />
      </div>
      <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {plans.map((plan) => {
          const href = resolveHref(plan.cta.link)
          const featured = Boolean(plan.badge)
          return (
            <li
              key={plan._id}
              id={plan.slug}
              className={cn(
                'flex scroll-mt-24 flex-col rounded-card border bg-surface p-6',
                featured ? 'border-accent ring-1 ring-accent' : 'border-border',
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <PlanHeading className="text-h3">{plan.name}</PlanHeading>
                {plan.badge && (
                  <span className="rounded-full bg-accent px-2.5 py-0.5 text-[0.75rem] font-semibold text-cta-fg">
                    {plan.badge}
                  </span>
                )}
              </div>
              {plan.tagline && <p className="mt-2 text-small text-fg-muted">{plan.tagline}</p>}
              <div className="mt-6 min-h-[5.5rem]">
                <Price plan={plan} />
              </div>
              {href && (
                <ButtonLink
                  href={href}
                  variant={featured ? 'primary' : (plan.cta.style ?? 'secondary')}
                  className="mt-6 w-full"
                >
                  {plan.cta.label}
                </ButtonLink>
              )}
              <ul className="mt-8 space-y-3 border-t border-border pt-6 text-small">
                {plan.highlights.map((highlight) => (
                  <li key={highlight} className="flex gap-2.5">
                    <Check
                      aria-hidden
                      className="mt-0.5 size-4 shrink-0 text-success"
                      strokeWidth={2.25}
                    />
                    {highlight}
                  </li>
                ))}
              </ul>
            </li>
          )
        })}
      </ul>
    </BlockSection>
  )
}
