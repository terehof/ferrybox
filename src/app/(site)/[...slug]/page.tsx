import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { notFoundMetadata } from '@/components/layout/NotFoundMessage'

import { BlockRenderer } from '@/components/blocks/BlockRenderer'
import { buildMetadata } from '@/features/seo/metadata'
import { PageJsonLd } from '@/features/seo/PageJsonLd'
import { ROUTES } from '@/sanity/links'
import { getPage, getPageSlugs, getSettings } from '@/sanity/fetch'

// Allowed to block on navigation: the slug has to be resolved before the response starts,
// or unknown paths would get a 200 with a noindex tag instead of a real 404 (reading
// `params` inside <Suspense> streams notFound() after the status is sent). The lookup is
// a cached read of prerendered pages, so the wait is a single round trip.
export const instant = false

// Page-builder pages: product, pricing, about, security, legal/*. Slugs not known at build
// render on first request and are cached from then on.
export async function generateStaticParams() {
  const slugs = await getPageSlugs()
  return slugs.map((slug) => ({ slug: slug.split('/') }))
}

async function loadPage(params: PageProps<'/[...slug]'>['params']) {
  const { slug } = await params
  const path = slug.join('/')
  const settings = await getSettings()
  // The home page lives at `/` only.
  if (path === settings.homeSlug) return null
  return getPage(path)
}

export async function generateMetadata({ params }: PageProps<'/[...slug]'>): Promise<Metadata> {
  const page = await loadPage(params)
  if (!page) return notFoundMetadata
  const hero = page.pageBuilder.find((block) => block._type === 'hero')
  return buildMetadata({
    title: page.title,
    description: hero?.subheading,
    seo: page.seo,
    path: ROUTES.page(page.slug),
    image: `/og/page/${page.slug}`,
  })
}

export default async function Page({ params }: PageProps<'/[...slug]'>) {
  const page = await loadPage(params)
  if (!page) notFound()
  return (
    <>
      <PageJsonLd blocks={page.pageBuilder} description={page.seo?.description} />
      <BlockRenderer blocks={page.pageBuilder} />
    </>
  )
}
