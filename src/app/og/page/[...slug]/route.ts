import { pageOgImage } from '@/features/seo/PageOgImage'
import { getPageSlugs } from '@/sanity/fetch'

// Share images for page-builder pages, prerendered per slug like the pages themselves.
export async function generateStaticParams() {
  const slugs = await getPageSlugs()
  return slugs.map((slug) => ({ slug: slug.split('/') }))
}

export async function GET(_request: Request, { params }: RouteContext<'/og/page/[...slug]'>) {
  const { slug } = await params
  return pageOgImage(slug.join('/'))
}
