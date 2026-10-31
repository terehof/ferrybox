import { Column, Heading, Link, Row, Section, Text } from '@react-email/components'
import type { ReactNode } from 'react'

import type { DemoRequest } from '@/features/demo-form/schema'

import { colors, EmailLayout, muted, text } from './EmailLayout'

interface Props {
  request: DemoRequest
}

/** To the site owner (DEMO_INBOX). Reply-to is the lead, so answering goes straight to them. */
export function DemoRequestEmail({ request }: Props) {
  const name = `${request.firstName} ${request.lastName}`
  const rows: [string, ReactNode][] = [
    ['Name', name],
    [
      'Email',
      <Link key="email" href={`mailto:${request.email}`} style={{ color: colors.accent }}>
        {request.email}
      </Link>,
    ],
    ['Agency', request.company],
    [
      'Website',
      request.website ? (
        <Link key="website" href={request.website} style={{ color: colors.accent }}>
          {request.website}
        </Link>
      ) : (
        '–'
      ),
    ],
    ['Team size', request.teamSize],
    ['Role', request.role],
    ['Tools', request.tools.length ? request.tools.join(', ') : '–'],
    ['Biggest pain', request.painPoint],
    ['Plan', request.plan ?? '–'],
  ]

  return (
    <EmailLayout
      preview={`${name} from ${request.company} wants a demo.`}
      footnote="Ferrybox is a fictional company. This email comes from a portfolio project by Sergey Terehov."
    >
      <Heading as="h1" style={{ ...text, fontSize: '22px', lineHeight: '30px', fontWeight: 700 }}>
        New demo request from {request.company}
      </Heading>
      <Section>
        {rows.map(([label, value]) => (
          <Row key={label} style={{ borderBottom: `1px solid ${colors.border}` }}>
            <Column
              style={{
                ...muted,
                width: '128px',
                padding: '8px 0',
                margin: 0,
                verticalAlign: 'top',
              }}
            >
              {label}
            </Column>
            <Column style={{ ...text, padding: '8px 0', margin: 0 }}>{value}</Column>
          </Row>
        ))}
      </Section>
      <Text style={{ ...muted, margin: '24px 0 8px' }}>Message</Text>
      <Text style={{ ...text, whiteSpace: 'pre-wrap' }}>{request.message ?? '–'}</Text>
      <Text style={{ ...muted, margin: 0 }}>
        Reply to this email to answer {request.firstName}.
      </Text>
    </EmailLayout>
  )
}

DemoRequestEmail.PreviewProps = {
  request: {
    firstName: 'Maya',
    lastName: 'Lindqvist',
    email: 'maya@northfold.studio',
    company: 'Northfold',
    website: 'https://northfold.studio',
    teamSize: '10-24',
    role: 'Operations',
    tools: ['Slack', 'Figma', 'QuickBooks'],
    painPoint: 'Approvals take too long',
    message: 'We run about 30 client projects at once and approvals live in email.',
    plan: 'agency',
  },
} satisfies Props

export default DemoRequestEmail
