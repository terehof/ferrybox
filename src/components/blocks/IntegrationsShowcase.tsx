import type { Route } from 'next'
import Link from 'next/link'

import { CtaButtons } from '@/components/ui/CtaButtons'
import { IntegrationLogo } from '@/features/integrations/IntegrationLogo'
import { ROUTES } from '@/sanity/links'
import type { BlockOf } from '@/sanity/types'

import { BlockSection } from './BlockSection'

export function IntegrationsShowcase({ block }: { block: BlockOf<'integrationsShowcase'> }) {
  const integrations = block.integrations.slice(0, block.limit ?? 12)
  if (!integrations.length) return null
  return (
    <BlockSection block={block}>
      <div className="grid items-center gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="flex flex-col items-start gap-6">
          {block.heading && <h2 className="text-h2">{block.heading}</h2>}
          {block.text && <p className="text-fg-muted">{block.text}</p>}
          <CtaButtons
            ctas={block.link ? [{ ...block.link, style: block.link.style ?? 'secondary' }] : []}
          />
        </div>
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {integrations.map((integration) => (
            <li key={integration._id}>
              <Link
                href={ROUTES.integration(integration.slug) as Route}
                className="group flex aspect-square flex-col items-center justify-center gap-3 rounded-card border border-border bg-surface p-3 text-fg-muted transition-colors duration-200 hover:border-fg-muted hover:text-fg"
              >
                <IntegrationLogo
                  logo={integration.logo}
                  className="size-8 opacity-70 transition-opacity duration-200 group-hover:opacity-100"
                />
                <span className="text-center text-small leading-tight">{integration.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </BlockSection>
  )
}
