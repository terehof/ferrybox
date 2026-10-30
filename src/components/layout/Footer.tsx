import type { Route } from 'next'
import Link from 'next/link'

import { Container } from '@/components/ui/Container'
import { author, type FooterColumn } from '@/config/site'

import { Logo } from './Logo'
import { ThemeToggle } from './ThemeToggle'

export function Footer({ columns }: { columns: FooterColumn[] }) {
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
          <p className="md:flex-1">
            <strong className="font-medium text-fg">Ferrybox is a fictional company.</strong> This
            site is a portfolio project by{' '}
            <a href={author.url} className="text-accent underline-offset-2 hover:underline">
              {author.name}
            </a>{' '}
            –{' '}
            <a href={author.repoUrl} className="text-accent underline-offset-2 hover:underline">
              see how it&apos;s built
            </a>
            .
          </p>
          <ThemeToggle className="self-start md:self-auto" />
        </Container>
      </div>
    </footer>
  )
}
