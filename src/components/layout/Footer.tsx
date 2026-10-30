import type { Route } from 'next'
import Link from 'next/link'

import { Container } from '@/components/ui/Container'
import { RichText } from '@/components/portable-text/RichText'
import type { FooterColumn } from '@/config/site'

import { Logo } from './Logo'
import { ThemeToggle } from './ThemeToggle'

interface FooterProps {
  columns: FooterColumn[]
  /** Portable Text from siteSettings: the "Ferrybox is fictional" note. */
  disclaimer: unknown[] | null
}

export function Footer({ columns, disclaimer }: FooterProps) {
  return (
    <footer className="border-t border-border bg-surface">
      <Container className="grid gap-10 py-16 lg:grid-cols-[1fr_2fr]">
        <div className="flex flex-col gap-4">
          <Link href="/" className="-m-1 w-fit rounded-control p-1">
            <Logo />
          </Link>
          <p className="max-w-xs text-small text-fg-muted">
            The client portal where agencies share work, collect approvals and get paid.
          </p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {columns.map((column) => (
            <div key={column.title}>
              <h2 className="font-sans text-small font-semibold text-fg">{column.title}</h2>
              <ul className="mt-4 flex flex-col gap-3">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href as Route}
                      className="text-small text-fg-muted transition-colors duration-150 hover:text-fg"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </Container>
      <div className="border-t border-border">
        <Container className="flex flex-col gap-4 py-6 text-small text-fg-muted md:flex-row md:items-center">
          <p className="shrink-0">© 2026 Ferrybox</p>
          <RichText
            value={disclaimer}
            simple
            className="md:flex-1 [&_strong]:font-medium [&_strong]:text-fg"
          />
          <ThemeToggle className="self-start md:self-auto" />
        </Container>
      </div>
    </footer>
  )
}
