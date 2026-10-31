import type { Route } from 'next'
import Link from 'next/link'

import { Badge } from '@/components/ui/Badge'
import { ROUTES } from '@/sanity/links'
import type { IntegrationCard as Card } from '@/sanity/types'

import { normalize } from './filter'
import { IntegrationLogo } from './IntegrationLogo'

/** Plans every paid team has, so they don't earn a badge. */
const BASE_PLANS = new Set(['free', 'studio'])

const STATUS = { beta: 'Beta', comingSoon: 'Coming soon' } as const

export function IntegrationBadges({ integration }: { integration: Card }) {
  const status = integration.status === 'available' ? null : STATUS[integration.status]
  const plan = integration.plan && !BASE_PLANS.has(integration.plan.slug) ? integration.plan : null
  if (!status && !plan) return null
  return (
    <div className="flex flex-wrap gap-2">
      {status && <Badge tone="accent">{status}</Badge>}
      {plan && <Badge>{plan.name} plan</Badge>}
    </div>
  )
}

/** The text the directory search matches: name, description and category, normalised. */
export const searchText = (integration: Card) =>
  normalize(`${integration.name} ${integration.shortDescription} ${integration.category.title}`)

export function IntegrationCard({
  integration,
  headingLevel = 'h2',
}: {
  integration: Card
  headingLevel?: 'h2' | 'h3'
}) {
  const Heading = headingLevel
  return (
    <article className="relative flex h-full flex-col gap-4 rounded-card border border-border bg-surface p-6 transition-colors duration-150 hover:border-fg-muted">
      <span className="flex size-11 items-center justify-center rounded-control border border-border bg-bg text-fg">
        <IntegrationLogo logo={integration.logo} className="size-6" />
      </span>
      <div className="flex flex-col gap-2">
        <Heading className="font-sans text-body font-semibold">
          <Link
            href={ROUTES.integration(integration.slug) as Route}
            className="after:absolute after:inset-0 after:rounded-card"
          >
            {integration.name}
          </Link>
        </Heading>
        <p className="text-small text-fg-muted">{integration.shortDescription}</p>
      </div>
      <div className="mt-auto">
        <IntegrationBadges integration={integration} />
      </div>
    </article>
  )
}
