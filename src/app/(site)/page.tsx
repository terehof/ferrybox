import { Badge } from '@/components/ui/Badge'
import { ButtonLink } from '@/components/ui/Button'
import { Section } from '@/components/ui/Section'

export default function Home() {
  return (
    <>
      <Section className="pt-16 lg:pt-24">
        <div className="flex max-w-3xl flex-col items-start gap-6">
          <Badge tone="accent">Client portal for agencies</Badge>
          <h1 className="text-h1">Get work across.</h1>
          <p className="max-w-prose text-fg-muted">
            Ferrybox gives every client a branded portal to review work, approve deliverables and
            pay invoices – so your projects stop living in email threads.
          </p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/book-a-demo">Book a demo</ButtonLink>
            <ButtonLink href="/pricing" variant="secondary">
              See pricing
            </ButtonLink>
          </div>
          <p className="text-small text-fg-muted">
            Free for up to 2 seats. Clients are always free.
          </p>
        </div>
      </Section>
      <Section tone="inverse">
        <div className="flex max-w-2xl flex-col items-start gap-6">
          <h2 className="text-h2">Your next project could be the calm one.</h2>
          <p className="text-fg-muted">
            Set up your first client portal in an afternoon. We&apos;ll help you move the projects
            you&apos;re running today.
          </p>
          <ButtonLink href="/book-a-demo">Book a demo</ButtonLink>
        </div>
      </Section>
    </>
  )
}
