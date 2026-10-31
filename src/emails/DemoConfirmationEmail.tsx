import { Heading, Link, Text } from '@react-email/components'

import { env } from '@/lib/env'

import { colors, EmailLayout, muted, text } from './EmailLayout'

interface Props {
  firstName: string
}

/** To the lead, right after they submit the form. */
export function DemoConfirmationEmail({ firstName }: Props) {
  const story = `${env.NEXT_PUBLIC_SITE_URL}/customers/northfold`
  return (
    <EmailLayout preview="We'll be in touch within one business day.">
      <Heading as="h1" style={{ ...text, fontSize: '24px', lineHeight: '32px', fontWeight: 700 }}>
        Thanks, {firstName} – your request is in.
      </Heading>
      <Text style={text}>
        We&apos;ll reply within one business day with a few times for a 30-minute call. Bring a real
        project – we&apos;ll set up a portal for it while we talk.
      </Text>
      <Text style={text}>
        In the meantime, here&apos;s how{' '}
        <Link href={story} style={{ color: colors.accent }}>
          Northfold cut approvals from 9 days to 3
        </Link>
        .
      </Text>
      <Text style={{ ...muted, margin: 0 }}>
        This is a portfolio demo: your message went to the site&apos;s developer, not a sales team.
        Reply to this email if you&apos;d like to talk about the build.
      </Text>
    </EmailLayout>
  )
}

DemoConfirmationEmail.PreviewProps = { firstName: 'Maya' } satisfies Props

export default DemoConfirmationEmail
