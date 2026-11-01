import type { Metadata, Route } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { notFoundMetadata } from '@/components/layout/NotFoundMessage'
import type { CSSProperties } from 'react'

import { RichText } from '@/components/portable-text/RichText'
import { Badge } from '@/components/ui/Badge'
import { ButtonLink } from '@/components/ui/Button'
import { DemoButton } from '@/components/ui/DemoButton'
import { Section } from '@/components/ui/Section'
import { IntegrationBadges, IntegrationCard } from '@/features/integrations/IntegrationCard'
import { BrandLogo, luminance } from '@/features/integrations/IntegrationLogo'
import { filterHref } from '@/features/integrations/filter'
import { buildMetadata } from '@/features/seo/metadata'
import { JsonLd } from '@/features/seo/JsonLd'
import { breadcrumbJsonLd } from '@/features/seo/schema'
import { getIntegration, getIntegrationSlugs } from '@/sanity/fetch'
import { ROUTES } from '@/sanity/links'

// Blocks on navigation for the same reason as /[...slug]: an unknown slug must resolve to a
// real 404 before the response starts streaming.
export const instant = false

const LISTING = '/integrations'

const SETUP = { native: 'Native', zapier: 'via Zapier', api: 'API' } as const

export async function generateStaticParams() {
  const slugs = await getIntegrationSlugs()
  return slugs.map((slug) => ({ slug }))
}

export async function generateMetadata({
  params,
}: PageProps<'/integrations/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const integration = await getIntegration(slug)
  if (!integration) return notFoundMetadata
  return buildMetadata({
    title: `${integration.name} integration`,
    description: integration.shortDescription,
    seo: integration.seo,
    path: ROUTES.integration(slug),
    ownImage: true,
  })
}

export default async function IntegrationPage({ params }: PageProps<'/integrations/[slug]'>) {
  const { slug } = await params
  const integration = await getIntegration(slug)
  if (!integration) notFound()

  const { category, plan } = integration
  const brand = integration.brandColor ?? undefined
  // Light brand colours (Mailchimp yellow) need a dark tile to stay visible.
  const darkTile = brand !== undefined && luminance(brand) > 0.6
  const categoryHref = filterHref(LISTING, category.slug, '')
  const facts = [
    { term: 'Category', detail: <Link href={categoryHref as Route}>{category.title}</Link> },
    { term: 'Available on', detail: plan ? `${plan.name} and up` : 'Every plan' },
    { term: 'Setup', detail: SETUP[integration.setupType] },
    { term: 'Built by', detail: 'Ferrybox' },
  ]

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Integrations', path: LISTING },
          { name: category.title, path: categoryHref },
          { name: integration.name },
        ])}
      />
      <Section reveal={false} className="pt-8 lg:pt-12">
        <nav aria-label="Breadcrumb" className="mb-10 text-small text-fg-muted">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href={LISTING} className="hover:text-fg">
                Integrations
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link href={categoryHref as Route} className="hover:text-fg">
                {category.title}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-fg">
              {integration.name}
            </li>
          </ol>
        </nav>

        <header className="flex flex-col gap-6 sm:flex-row sm:items-start">
          <span
            className="flex size-20 shrink-0 items-center justify-center rounded-card shadow-float ring-2 ring-(--brand) ring-offset-4 ring-offset-bg"
            style={
              {
                '--brand': brand ?? 'var(--border)',
                backgroundColor: darkTile ? '#0e1b2c' : '#ffffff',
              } as CSSProperties
            }
          >
            <BrandLogo logo={integration.logo} color={brand ?? '#0e1b2c'} className="size-10" />
          </span>
          <div className="flex flex-col gap-4">
            <h1 className="text-h1">{integration.name}</h1>
            <p className="max-w-prose text-lg text-fg-muted">{integration.shortDescription}</p>
            <div className="flex flex-wrap gap-2">
              <Badge>{category.title}</Badge>
              {integration.status === 'available' && <Badge tone="success">Available</Badge>}
              <IntegrationBadges integration={integration} />
            </div>
            <div className="mt-2 flex flex-wrap gap-3">
              <ButtonLink href="/book-a-demo">Book a demo</ButtonLink>
              <DemoButton
                variant="secondary"
                align="left"
                note="Demo site – there are no docs behind this"
                className="text-fg-muted"
              >
                Read the docs
              </DemoButton>
            </div>
          </div>
        </header>

        <div className="mt-16 grid gap-12 lg:grid-cols-[16rem_1fr] lg:gap-16">
          <aside>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-5 rounded-card border border-border bg-surface p-6 lg:sticky lg:top-24 lg:grid-cols-1">
              {facts.map((fact) => (
                <div key={fact.term}>
                  <dt className="text-small text-fg-muted">{fact.term}</dt>
                  <dd className="mt-1 font-medium [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:text-accent">
                    {fact.detail}
                  </dd>
                </div>
              ))}
            </dl>
          </aside>

          <div className="max-w-[68ch] space-y-12">
            {integration.overview && (
              <section aria-labelledby="overview">
                <h2 id="overview" className="text-h3">
                  Overview
                </h2>
                <RichText value={integration.overview} className="mt-5 text-fg-muted" />
              </section>
            )}
            {integration.capabilities?.length ? (
              <section aria-labelledby="capabilities">
                <h2 id="capabilities" className="text-h3">
                  What you can do
                </h2>
                <ul className="mt-5 list-disc space-y-2 pl-6 marker:text-accent">
                  {integration.capabilities.map((capability) => (
                    <li key={capability}>{capability}</li>
                  ))}
                </ul>
              </section>
            ) : null}
            {integration.setupSteps?.length ? (
              <section aria-labelledby="setup">
                <h2 id="setup" className="text-h3">
                  How to set it up
                </h2>
                <ol className="mt-5 space-y-4">
                  {integration.setupSteps.map((step, index) => (
                    <li key={step} className="flex gap-4">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-border font-mono text-small">
                        {index + 1}
                      </span>
                      <span className="pt-0.5">{step}</span>
                    </li>
                  ))}
                </ol>
              </section>
            ) : null}
          </div>
        </div>
      </Section>

      {integration.related.length > 0 && (
        <Section tone="surface">
          <h2 className="mb-8 text-h2">More in {category.title}</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {integration.related.map((related) => (
              <li key={related._id}>
                <IntegrationCard integration={related} headingLevel="h3" />
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  )
}
