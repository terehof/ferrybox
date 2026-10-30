import { PricingCalculator as Calculator } from '@/features/pricing/PricingCalculator'
import { PAID_PLANS, toPlanPrices } from '@/features/pricing/plans'
import { getPricing } from '@/sanity/fetch'
import type { BlockOf } from '@/sanity/types'

import { BlockSection } from './BlockSection'

export async function PricingCalculator({ block }: { block: BlockOf<'pricingCalculator'> }) {
  const { plans } = await getPricing()
  const prices = toPlanPrices(plans)
  if (!prices) return null

  const planNames = Object.fromEntries(
    PAID_PLANS.map((slug) => [slug, plans.find((plan) => plan.slug === slug)?.name ?? slug]),
  ) as Record<(typeof PAID_PLANS)[number], string>

  return (
    <BlockSection block={block}>
      {(Boolean(block.heading) || Boolean(block.text)) && (
        <div className="mb-10 max-w-2xl">
          {block.heading && <h2 className="text-h2">{block.heading}</h2>}
          {block.text && <p className="mt-4 text-fg-muted">{block.text}</p>}
        </div>
      )}
      <Calculator
        prices={prices}
        planNames={planNames}
        // Only a fallback: the billing state itself comes from the pricing table on <html>.
        defaultBilling="annual"
        salesHref="/book-a-demo?plan=enterprise"
      />
    </BlockSection>
  )
}
