import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { SkipLink } from '@/components/layout/SkipLink'
import { getSettings } from '@/sanity/fetch'
import { toNavLinks } from '@/sanity/navigation'

export default async function SiteLayout({ children }: LayoutProps<'/'>) {
  const settings = await getSettings()
  const [cta] = toNavLinks(settings.headerCta ? [settings.headerCta] : [])
  return (
    <>
      <SkipLink />
      <Header
        nav={toNavLinks(settings.headerNav)}
        cta={cta ?? { label: 'Book a demo', href: '/book-a-demo' }}
      />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <Footer
        columns={(settings.footerColumns ?? []).map((column) => ({
          title: column.title,
          links: toNavLinks(column.links),
        }))}
        disclaimer={settings.disclaimer}
      />
    </>
  )
}
