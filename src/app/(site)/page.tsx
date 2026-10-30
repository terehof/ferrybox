import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { BlockRenderer } from '@/components/blocks/BlockRenderer'
import { getPage, getSettings } from '@/sanity/fetch'

async function getHomePage() {
  const settings = await getSettings()
  return getPage(settings.homeSlug)
}

export async function generateMetadata(): Promise<Metadata> {
  const page = await getHomePage()
  return {
    ...(page?.seo?.title && { title: page.seo.title }),
    ...(page?.seo?.description && { description: page.seo.description }),
  }
}

export default async function HomePage() {
  const page = await getHomePage()
  if (!page) notFound()
  return <BlockRenderer blocks={page.pageBuilder} />
}
