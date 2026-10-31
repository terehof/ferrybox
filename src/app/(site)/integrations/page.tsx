import type { Metadata } from 'next'

import { CtaButtons } from '@/components/ui/CtaButtons'
import { Section } from '@/components/ui/Section'
import { IntegrationCard, searchText } from '@/features/integrations/IntegrationCard'
import { IntegrationsFilter } from '@/features/integrations/IntegrationsFilter'
import { filterScript } from '@/features/integrations/filter'
import { getIntegrations } from '@/sanity/fetch'
import { resolveHref } from '@/sanity/links'

const PATH = '/integrations'

export async function generateMetadata(): Promise<Metadata> {
  const { copy } = await getIntegrations()
  const description = copy?.seo?.description ?? copy?.intro
  return {
    title: copy?.seo?.title ?? `${copy?.heading ?? 'Integrations'} – Ferrybox`,
    ...(description && { description }),
    // Filters live in the query string of one static page, so every variant points here.
    alternates: { canonical: PATH },
  }
}

export default async function IntegrationsPage() {
  const { categories, integrations, copy } = await getIntegrations()
  const askHref = resolveHref(copy?.bottomCta?.link) ?? '/book-a-demo'

  return (
    <>
      <Section className="pt-12 lg:pt-20">
        <header className="mb-10 max-w-2xl">
          <h1 className="text-h1">{copy?.heading ?? 'Integrations'}</h1>
          {copy?.intro && <p className="mt-6 text-lg text-fg-muted">{copy.intro}</p>}
        </header>
        <IntegrationsFilter
          categories={categories}
          total={integrations.length}
          emptyText={copy?.emptyStateText ?? 'No integrations match "{q}".'}
          askHref={askHref}
        >
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {integrations.map((integration) => (
              <li
                key={integration._id}
                data-int-card
                data-category={integration.category.slug}
                data-search={searchText(integration)}
                // The inline filter script hides cards before hydration.
                suppressHydrationWarning
              >
                <IntegrationCard integration={integration} />
              </li>
            ))}
          </ul>
        </IntegrationsFilter>
        <script dangerouslySetInnerHTML={{ __html: filterScript() }} />
      </Section>
      {copy?.bottomHeading && (
        <Section tone="surface">
          <div className="flex flex-col items-start gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h2 className="text-h2">{copy.bottomHeading}</h2>
              {copy.bottomText && <p className="mt-4 text-fg-muted">{copy.bottomText}</p>}
            </div>
            <CtaButtons ctas={copy.bottomCta ? [copy.bottomCta] : []} />
          </div>
        </Section>
      )}
    </>
  )
}
