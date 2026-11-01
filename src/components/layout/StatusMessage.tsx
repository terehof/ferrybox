import type { ReactNode } from 'react'

import { Section } from '@/components/ui/Section'

interface StatusMessageProps {
  eyebrow: string
  heading: string
  text?: string | null | undefined
  children?: ReactNode
}

/** The body of the 404 and error pages. Plain markup, so client error boundaries can use it too. */
export function StatusMessage({ eyebrow, heading, text, children }: StatusMessageProps) {
  return (
    <Section reveal={false} className="pt-16 lg:pt-28">
      <div className="max-w-2xl">
        <p className="font-mono text-small text-fg-muted">{eyebrow}</p>
        <h1 className="mt-4 text-h1">{heading}</h1>
        {text && <p className="mt-6 text-lg text-fg-muted">{text}</p>}
        {children && <div className="mt-10">{children}</div>}
      </div>
    </Section>
  )
}
