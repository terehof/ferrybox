import { Info, Lightbulb, TriangleAlert } from 'lucide-react'
import { PortableText, type PortableTextComponents } from 'next-sanity'

import { CmsLink } from '@/components/ui/CmsLink'
import { SanityImage } from '@/components/ui/SanityImage'
import { cn } from '@/lib/cn'
import type { ImageValue } from '@/sanity/image'
import type { LinkValue } from '@/sanity/links'

// Page-builder serializers. The blog adds heading anchors and the TOC on top of these (task 12).

const CALLOUTS = {
  tip: { Icon: Lightbulb, label: 'Tip', className: 'border-success/40' },
  note: { Icon: Info, label: 'Note', className: 'border-border' },
  warning: { Icon: TriangleAlert, label: 'Warning', className: 'border-accent/40' },
} as const

const marks: PortableTextComponents['marks'] = {
  link: ({ value, children }) => (
    <CmsLink
      link={value as LinkValue}
      className="text-accent underline decoration-accent/40 underline-offset-2 hover:decoration-accent"
    >
      {children}
    </CmsLink>
  ),
  code: ({ children }) => (
    <code className="rounded bg-fg/5 px-1 py-0.5 font-mono text-[0.9em]">{children}</code>
  ),
}

const lists: PortableTextComponents['list'] = {
  bullet: ({ children }) => (
    <ul className="list-disc space-y-2 pl-6 marker:text-fg-muted">{children}</ul>
  ),
  number: ({ children }) => (
    <ol className="list-decimal space-y-2 pl-6 marker:text-fg-muted">{children}</ol>
  ),
}

/** Short text: FAQ answers, callout bodies, the footer disclaimer. */
export const simpleComponents: PortableTextComponents = {
  marks,
  list: lists,
  block: { normal: ({ children }) => <p>{children}</p> },
}

const richComponents: PortableTextComponents = {
  marks,
  list: lists,
  block: {
    normal: ({ children }) => <p>{children}</p>,
    h2: ({ children }) => <h2 className="mt-12 text-h3 first:mt-0">{children}</h2>,
    h3: ({ children }) => <h3 className="mt-8 font-sans text-body font-semibold">{children}</h3>,
    h4: ({ children }) => <h4 className="mt-6 font-semibold">{children}</h4>,
    blockquote: ({ children }) => (
      <blockquote className="border-l-2 border-accent pl-5 font-display text-h3 leading-snug text-balance">
        {children}
      </blockquote>
    ),
  },
  types: {
    callout: ({ value }: { value: { tone?: keyof typeof CALLOUTS; body?: unknown[] } }) => {
      const { Icon, label, className } = CALLOUTS[value.tone ?? 'note']
      return (
        <aside className={cn('flex gap-3 rounded-card border bg-surface p-5', className)}>
          <Icon aria-hidden className="mt-1 size-5 shrink-0 text-fg-muted" strokeWidth={1.75} />
          <div className="space-y-3">
            <span className="sr-only">{label}: </span>
            <PortableText value={value.body} components={simpleComponents} />
          </div>
        </aside>
      )
    },
    codeBlock: ({ value }: { value: { code?: string; filename?: string; language?: string } }) => (
      <figure className="overflow-hidden rounded-card border border-border bg-surface">
        {value.filename && (
          <figcaption className="border-b border-border px-4 py-2 font-mono text-small text-fg-muted">
            {value.filename}
          </figcaption>
        )}
        <pre className="overflow-x-auto p-4 font-mono text-small">
          <code>{value.code}</code>
        </pre>
      </figure>
    ),
    accessibleImage: ({ value }: { value: ImageValue }) => (
      <figure>
        <SanityImage
          image={value}
          sizes="(min-width: 768px) 68ch, 100vw"
          className="rounded-media"
        />
        {value.caption && (
          <figcaption className="mt-2 text-small text-fg-muted">{value.caption}</figcaption>
        )}
      </figure>
    ),
  },
}

interface RichTextProps {
  value: unknown[] | null | undefined
  simple?: boolean
  className?: string
}

export function RichText({ value, simple = false, className }: RichTextProps) {
  if (!value?.length) return null
  return (
    <div className={cn('space-y-5', className)}>
      <PortableText value={value} components={simple ? simpleComponents : richComponents} />
    </div>
  )
}
