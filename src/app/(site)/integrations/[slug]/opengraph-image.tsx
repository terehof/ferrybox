import { Eyebrow, MARK, OgFrame, ogImage, svgLogo, Title } from '@/features/seo/og'
import { getIntegration, getIntegrationSlugs } from '@/sanity/fetch'

export { contentType, size } from '@/features/seo/og'
export const alt = 'Ferrybox integration'

function Tile({ src }: { src: string }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 132,
        height: 132,
        borderRadius: 28,
        backgroundColor: '#f7f5f0',
      }}
    >
      {/* eslint-disable-next-line jsx-a11y/alt-text -- Satori, not HTML */}
      <img src={src} width={76} height={76} />
    </div>
  )
}

// Prerendered per slug, like the page.
export async function generateStaticParams() {
  const slugs = await getIntegrationSlugs()
  return slugs.map((slug) => ({ slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const integration = await getIntegration(slug)
  if (!integration)
    return ogImage(
      <OgFrame>
        <Title>Ferrybox integrations</Title>
      </OgFrame>,
    )
  const logo = await svgLogo(integration.logo, integration.brandColor ?? '#0e1b2c')
  return ogImage(
    <OgFrame footer={integration.shortDescription}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 28, marginBottom: 40 }}>
        <Tile src={MARK} />
        <span style={{ fontSize: 64, color: '#a9b4c2' }}>+</span>
        {logo && <Tile src={logo} />}
      </div>
      <Eyebrow>{integration.category.title}</Eyebrow>
      <Title>{`Ferrybox + ${integration.name}`}</Title>
    </OgFrame>,
  )
}
