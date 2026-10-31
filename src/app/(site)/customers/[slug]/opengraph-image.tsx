import { OgFrame, ogImage, SIGNAL, svgLogo, svgRatio, Title } from '@/features/seo/og'
import { getCustomerStory, getCustomerStorySlugs } from '@/sanity/fetch'

export { contentType, size } from '@/features/seo/og'
export const alt = 'Ferrybox customer story'

// Prerendered per slug, like the page.
export async function generateStaticParams() {
  const slugs = await getCustomerStorySlugs()
  return slugs.map((slug) => ({ slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const story = await getCustomerStory(slug)
  if (!story)
    return ogImage(
      <OgFrame>
        <Title>Ferrybox customer stories</Title>
      </OgFrame>,
    )
  const logo = await svgLogo(story.logo, '#f7f5f0')
  const logoHeight = 44
  return ogImage(
    <OgFrame
      footer={
        logo ? (
          // eslint-disable-next-line jsx-a11y/alt-text -- Satori, not HTML
          <img src={logo} height={logoHeight} width={Math.round(logoHeight * svgRatio(logo))} />
        ) : (
          story.companyName
        )
      }
    >
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 28, marginBottom: 24 }}>
        <span
          style={{ fontFamily: 'Bricolage Grotesque', fontSize: 132, lineHeight: 1, color: SIGNAL }}
        >
          {story.headlineStat.value}
        </span>
        <span style={{ fontSize: 30, color: '#a9b4c2', maxWidth: 420 }}>
          {story.headlineStat.label}
        </span>
      </div>
      <Title fontSize={story.title.length > 70 ? 44 : 52}>{story.title}</Title>
    </OgFrame>,
  )
}
