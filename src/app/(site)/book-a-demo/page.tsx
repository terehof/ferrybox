import { CircleCheck } from 'lucide-react'
import type { Metadata } from 'next'

import { SanityImage } from '@/components/ui/SanityImage'
import { Section } from '@/components/ui/Section'
import { DemoForm } from '@/features/demo-form/DemoForm'
import { env } from '@/lib/env'
import { serverEnv } from '@/lib/env.server'
import { getBookDemo } from '@/sanity/fetch'

const FALLBACK_SUCCESS =
  "We'll email {email} within one business day with a few times that work. In the meantime, here's how Northfold cut approvals from 9 days to 3."

export async function generateMetadata(): Promise<Metadata> {
  const copy = await getBookDemo()
  const description = copy?.seo?.description ?? copy?.intro
  return {
    title: copy?.seo?.title ?? `${copy?.heading ?? 'Book a demo'} – Ferrybox`,
    ...(description && { description }),
    // ?plan= only pre-fills the form.
    alternates: { canonical: '/book-a-demo' },
  }
}

// Static shell: the copy is cached under `listings`, the form is a client island and the
// submission a Server Action. ?plan= is read on the client so the page stays prerendered.
export default async function BookDemoPage() {
  const copy = await getBookDemo()
  const quote = copy?.testimonial

  return (
    <Section className="pt-12 lg:pt-20">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <div>
          <h1 className="text-h1">{copy?.heading ?? 'See Ferrybox with your own projects'}</h1>
          {copy?.intro && (
            <p className="mt-6 hidden text-lg text-fg-muted lg:block">{copy.intro}</p>
          )}
          {copy?.bullets && copy.bullets.length > 0 && (
            <ul className="mt-6 space-y-3 lg:mt-8">
              {copy.bullets.map((bullet) => (
                <li key={bullet} className="flex gap-3">
                  <CircleCheck aria-hidden className="mt-1 size-5 shrink-0 text-success" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          )}
          {quote && (
            <figure className="mt-12 hidden border-l-2 border-accent pl-6 lg:block">
              <blockquote className="font-display text-xl leading-snug text-balance">
                <p>&ldquo;{quote.quote}&rdquo;</p>
              </blockquote>
              <figcaption className="mt-4 flex items-center gap-3">
                {quote.avatar?.asset && (
                  <SanityImage
                    image={{ ...quote.avatar, decorative: true }}
                    sizes="40px"
                    aspect={1}
                    className="size-10 rounded-full object-cover"
                  />
                )}
                <div className="text-small">
                  <p className="font-semibold">{quote.personName}</p>
                  <p className="text-fg-muted">
                    {quote.personRole}
                    {quote.company && `, ${quote.company.companyName}`}
                  </p>
                </div>
              </figcaption>
            </figure>
          )}
        </div>

        <div>
          <div className="rounded-card border border-border bg-surface p-5 sm:p-8">
            <DemoForm
              allowFreeEmail={serverEnv.DEMO_ALLOW_FREE_EMAIL}
              turnstileSiteKey={env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
              successText={copy?.successText ?? FALLBACK_SUCCESS}
            />
          </div>
          <p className="mt-4 text-small text-fg-muted">
            This is a portfolio demo – your message goes to the site&apos;s developer, not a sales
            team. Use a real address only if you want a reply.
          </p>
        </div>
      </div>
    </Section>
  )
}
