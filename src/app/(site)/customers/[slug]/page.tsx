import type { Metadata, Route } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { notFoundMetadata } from '@/components/layout/NotFoundMessage'

import { RichText } from '@/components/portable-text/RichText'
import { ButtonLink } from '@/components/ui/Button'
import { SanityImage } from '@/components/ui/SanityImage'
import { Section } from '@/components/ui/Section'
import { StoryCard, StoryLogo } from '@/features/customers/StoryCard'
import { buildMetadata } from '@/features/seo/metadata'
import { JsonLd } from '@/features/seo/JsonLd'
import { articleJsonLd, breadcrumbJsonLd } from '@/features/seo/schema'
import { getCustomerStory, getCustomerStorySlugs } from '@/sanity/fetch'
import { ROUTES } from '@/sanity/links'
import type { CustomerStory } from '@/sanity/types'

// Blocks on navigation for the same reason as /[...slug]: an unknown slug must resolve to a
// real 404 before the response starts streaming.
export const instant = false

const LISTING = '/customers'

const monthYear = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

type BodyBlock = CustomerStory['body'][number]

const plainText = (block: BodyBlock) =>
  block._type === 'block' ? (block.children ?? []).map((span) => span.text ?? '').join('') : ''

export async function generateStaticParams() {
  const slugs = await getCustomerStorySlugs()
  return slugs.map((slug) => ({ slug }))
}

export async function generateMetadata({
  params,
}: PageProps<'/customers/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const story = await getCustomerStory(slug)
  if (!story) return notFoundMetadata
  return buildMetadata({
    title: story.title,
    description: `${story.companyName}, ${story.industry.toLowerCase()}: ${story.headlineStat.value} ${story.headlineStat.label} with Ferrybox.`,
    seo: story.seo,
    path: ROUTES.customerStory(slug),
    article: { publishedTime: story._createdAt, modifiedTime: story._updatedAt },
    ownImage: true,
  })
}

export default async function CustomerStoryPage({ params }: PageProps<'/customers/[slug]'>) {
  const { slug } = await params
  const story = await getCustomerStory(slug)
  if (!story) notFound()

  const { quote } = story
  // The pull quote below carries the attribution, so drop the body's copy of the same words.
  const body = quote
    ? story.body.filter(
        (block) =>
          !(
            block._type === 'block' &&
            block.style === 'blockquote' &&
            plainText(block) === quote.text
          ),
      )
    : story.body
  const facts = [
    { term: 'Industry', detail: story.industry },
    { term: 'Team size', detail: story.teamSize },
    { term: 'Location', detail: story.location },
    {
      term: 'Plan',
      detail: story.plan && <Link href="/pricing">{story.plan.name}</Link>,
    },
    {
      term: 'Using since',
      detail: story.customerSince && monthYear.format(new Date(story.customerSince)),
    },
  ].filter((fact) => fact.detail)
  const integrations = story.integrations ?? []

  const path = ROUTES.customerStory(slug)

  return (
    <>
      <JsonLd
        data={[
          articleJsonLd(story, path),
          breadcrumbJsonLd([
            { name: 'Customer stories', path: LISTING },
            { name: story.companyName },
          ]),
        ]}
      />
      <Section reveal={false} className="pt-8 lg:pt-12">
        <nav aria-label="Breadcrumb" className="mb-10 text-small text-fg-muted">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href={LISTING} className="hover:text-fg">
                Customer stories
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-fg">
              {story.companyName}
            </li>
          </ol>
        </nav>

        <header className="flex max-w-4xl flex-col gap-6">
          <StoryLogo story={story} className="h-8" />
          <h1 className="text-h1 text-balance">{story.title}</h1>
        </header>
        <SanityImage
          image={story.coverImage}
          sizes="(min-width: 1280px) 1216px, 100vw"
          aspect={16 / 9}
          priority
          className="mt-10 aspect-video w-full rounded-media object-cover"
        />

        <dl className="mt-12 grid gap-x-8 gap-y-8 sm:grid-cols-3">
          {story.stats.map((stat) => (
            <div
              key={stat._key}
              className="flex flex-col-reverse justify-end gap-2 border-t border-border pt-6"
            >
              <dt className="text-fg-muted">{stat.label}</dt>
              <dd className="font-display text-h2 font-semibold tabular-nums">{stat.value}</dd>
            </div>
          ))}
        </dl>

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
              {integrations.length > 0 && (
                <div className="col-span-2 lg:col-span-1">
                  <dt className="text-small text-fg-muted">Integrations used</dt>
                  <dd className="mt-1 font-medium">
                    <ul className="flex flex-wrap gap-x-3 gap-y-1">
                      {integrations.map((integration) => (
                        <li key={integration._id}>
                          <Link
                            href={ROUTES.integration(integration.slug) as Route}
                            className="underline underline-offset-2 hover:text-accent"
                          >
                            {integration.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              )}
            </dl>
          </aside>

          <div className="max-w-[68ch]">
            <RichText value={body} className="text-fg-muted [&_h2]:text-fg" />
            {quote && (
              <figure className="mt-12 border-l-2 border-accent pl-6">
                <blockquote className="font-display text-h3 leading-snug text-balance">
                  <p>&ldquo;{quote.text}&rdquo;</p>
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-4">
                  <SanityImage
                    image={quote.personAvatar && { ...quote.personAvatar, decorative: true }}
                    sizes="48px"
                    aspect={1}
                    className="size-12 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-semibold">{quote.personName}</p>
                    <p className="text-small text-fg-muted">
                      {quote.personRole}, {story.companyName}
                    </p>
                  </div>
                </figcaption>
              </figure>
            )}
          </div>
        </div>
      </Section>

      {story.more.length > 0 && (
        <Section tone="surface">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-h2">More stories</h2>
            <Link
              href={LISTING}
              className="font-medium underline underline-offset-2 hover:text-accent"
            >
              All customer stories
            </Link>
          </div>
          <ul className="grid gap-6 md:grid-cols-2">
            {story.more.map((other) => (
              <li key={other._id}>
                <StoryCard story={other} headingLevel="h3" />
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section tone="inverse">
        <div className="flex flex-col items-start gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-h2">Your next project could be the calm one.</h2>
            <p className="mt-4 text-fg-muted">
              Set up your first client portal in an afternoon. We&apos;ll help you move the projects
              you&apos;re running today.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/book-a-demo">Book a demo</ButtonLink>
            <ButtonLink href="/pricing#free" variant="secondary">
              Start free
            </ButtonLink>
          </div>
        </div>
      </Section>
    </>
  )
}
