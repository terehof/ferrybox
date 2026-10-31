import { buildRss } from '@/features/changelog/rss'
import { env } from '@/lib/env'
import { getChangelog } from '@/sanity/fetch'

// Prerendered at build: the only data comes from the cached, `changelog`-tagged fetcher, so a
// publish revalidates the feed together with the listing page.
export async function GET() {
  const { entries, copy } = await getChangelog()
  const xml = buildRss({
    title: 'Ferrybox changelog',
    description: copy?.intro ?? 'New features, improvements and fixes in Ferrybox.',
    siteUrl: env.NEXT_PUBLIC_SITE_URL,
    items: entries,
  })
  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  })
}
