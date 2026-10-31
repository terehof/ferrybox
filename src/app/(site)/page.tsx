import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { BlockRenderer } from '@/components/blocks/BlockRenderer'
import { buildMetadata } from '@/features/seo/metadata'
import { JsonLd } from '@/features/seo/JsonLd'
import { PageJsonLd } from '@/features/seo/PageJsonLd'
import { webSiteJsonLd } from '@/features/seo/schema'
import { getPage, getSettings } from '@/sanity/fetch'

async function getHomePage() {
  const settings = await getSettings()
  return { settings, page: await getPage(settings.homeSlug) }
}

export async function generateMetadata(): Promise<Metadata> {
  const { page } = await getHomePage()
  // No title: the home page keeps the site default.
  return buildMetadata({ seo: page?.seo, path: '/' })
}

export default async function HomePage() {
  const { settings, page } = await getHomePage()
  if (!page) notFound()
  return (
    <>
      <JsonLd data={webSiteJsonLd(settings)} />
      <PageJsonLd blocks={page.pageBuilder} />
      <BlockRenderer blocks={page.pageBuilder} />
    </>
  )
}
