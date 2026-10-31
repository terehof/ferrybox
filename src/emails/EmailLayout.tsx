import { Body, Container, Head, Hr, Html, Preview, Section, Text } from '@react-email/components'
import type { CSSProperties, ReactNode } from 'react'

// Shared frame for the demo emails: brand colours from tokens.css, inline styles only
// (email clients ignore stylesheets), system fonts. `footnote` adds a muted line under a rule.

export const colors = {
  paper: '#f7f5f0',
  white: '#ffffff',
  ink: '#0e1b2c',
  muted: '#5b6b7f',
  border: '#d9dee5',
  signal: '#ff5a1f',
  accent: '#b83a0e',
}

export const text: CSSProperties = {
  margin: '0 0 16px',
  fontSize: '16px',
  lineHeight: '24px',
  color: colors.ink,
}

export const muted: CSSProperties = {
  ...text,
  fontSize: '14px',
  lineHeight: '20px',
  color: colors.muted,
}

export function EmailLayout({
  preview,
  footnote,
  children,
}: {
  preview: string
  footnote?: ReactNode
  children: ReactNode
}) {
  return (
    <Html lang="en">
      <Head />
      <Preview>{preview}</Preview>
      <Body
        style={{
          margin: 0,
          padding: '24px 12px',
          backgroundColor: colors.paper,
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
        }}
      >
        <Container
          style={{
            maxWidth: '560px',
            padding: '32px',
            backgroundColor: colors.white,
            border: `1px solid ${colors.border}`,
            borderRadius: '16px',
          }}
        >
          <Text style={{ ...text, margin: '0 0 24px', fontSize: '18px', fontWeight: 700 }}>
            <span style={{ color: colors.signal }}>■</span> Ferrybox
          </Text>
          {children}
          {footnote && (
            <>
              <Hr style={{ borderColor: colors.border, margin: '24px 0 16px' }} />
              <Section>
                <Text style={{ ...muted, margin: 0 }}>{footnote}</Text>
              </Section>
            </>
          )}
        </Container>
      </Body>
    </Html>
  )
}
