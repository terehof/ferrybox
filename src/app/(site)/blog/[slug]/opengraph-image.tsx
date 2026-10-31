import { readingTimeLabel } from '@/features/blog/PostMeta'
import { Eyebrow, OgFrame, ogImage, pngUrl, Title } from '@/features/seo/og'
import { getPost, getPostSlugs } from '@/sanity/fetch'

export { contentType, size } from '@/features/seo/og'
export const alt = 'Ferrybox blog post'

// Prerendered per slug, like the page.
export async function generateStaticParams() {
  const slugs = await getPostSlugs()
  return slugs.map((slug) => ({ slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post)
    return ogImage(
      <OgFrame>
        <Title>Ferrybox blog</Title>
      </OgFrame>,
    )
  const avatar = pngUrl(post.author.avatar, 112)
  return ogImage(
    <OgFrame
      footer={
        <>
          {avatar && (
            // eslint-disable-next-line jsx-a11y/alt-text -- Satori, not HTML
            <img src={avatar} width={56} height={56} style={{ borderRadius: 999 }} />
          )}
          <span style={{ color: '#f7f5f0' }}>{post.author.name}</span>
          <span>·</span>
          <span>{readingTimeLabel(post.readingTime)}</span>
        </>
      }
    >
      <Eyebrow>{post.categories[0]?.title ?? 'Blog'}</Eyebrow>
      <Title>{post.title}</Title>
    </OgFrame>,
  )
}
