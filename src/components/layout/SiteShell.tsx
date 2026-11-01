import { type ReactNode, ViewTransition } from 'react'

import { DraftModeTools } from '@/features/draft-mode/DraftModeTools'
import { JsonLd } from '@/features/seo/JsonLd'
import { organizationJsonLd } from '@/features/seo/schema'
import { getSettings } from '@/sanity/fetch'
import { toNavLinks } from '@/sanity/navigation'

import { Footer } from './Footer'
import { Header } from './Header'
import { SkipLink } from './SkipLink'

/** Header, main and footer. Used by the (site) layout and by the root 404 for unmatched URLs. */
export async function SiteShell({ children }: { children: ReactNode }) {
  const settings = await getSettings()
  const [cta] = toNavLinks(settings.headerCta ? [settings.headerCta] : [])
  return (
    <>
      <SkipLink />
      <Header
        nav={toNavLinks(settings.headerNav)}
        cta={cta ?? { label: 'Book a demo', href: '/book-a-demo' }}
      />
      {/* Crossfades the page content on client-side navigation (see globals.css). */}
      <ViewTransition>
        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
      </ViewTransition>
      <Footer
        columns={(settings.footerColumns ?? []).map((column) => ({
          title: column.title,
          links: toNavLinks(column.links),
        }))}
        disclaimer={settings.disclaimer}
      />
      <JsonLd data={organizationJsonLd(settings)} />
      <DraftModeTools />
    </>
  )
}
