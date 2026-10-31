import { getPage, getSettings } from '@/sanity/fetch'

import { Eyebrow, OgFrame, ogImage, Title } from './og'

/**
 * Page-builder pages' share image: the eyebrow of the first hero, then the page title. Served by
 * app/og/page/[...slug] – an opengraph-image file can't sit under the [...slug] catch-all.
 */
export async function pageOgImage(slug: string) {
  const [settings, page] = await Promise.all([getSettings(), getPage(slug)])
  const hero = page?.pageBuilder.find((block) => block._type === 'hero')
  return ogImage(
    <OgFrame footer="The client portal for agencies">
      {hero?.eyebrow && <Eyebrow>{hero.eyebrow}</Eyebrow>}
      <Title>{page?.title ?? settings.title}</Title>
    </OgFrame>,
  )
}
