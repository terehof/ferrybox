import { DEFAULT_TITLE } from '@/features/seo/metadata'
import { OgFrame, ogImage, Title } from '@/features/seo/og'

export { contentType, size } from '@/features/seo/og'
export const alt = DEFAULT_TITLE

/** The site default: home, listings and every route without its own template. */
export default function Image() {
  return ogImage(
    <OgFrame footer="The client portal for agencies">
      <Title fontSize={120}>Get work across.</Title>
    </OgFrame>,
  )
}
