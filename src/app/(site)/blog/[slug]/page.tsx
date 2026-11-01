import type { Metadata, Route } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { notFoundMetadata } from '@/components/layout/NotFoundMessage'

import { RichText } from '@/components/portable-text/RichText'
import { ButtonLink } from '@/components/ui/Button'
import { SanityImage } from '@/components/ui/SanityImage'
import { Section } from '@/components/ui/Section'
import { BLOG_PATH } from '@/features/blog/BlogListing'
import { CopyLinkToast } from '@/features/blog/CopyLinkToast'
import { PostCard } from '@/features/blog/PostCard'
import { AuthorAvatar, PostDate } from '@/features/blog/PostMeta'
import { pickRelated } from '@/features/blog/related'
import { Toc } from '@/features/blog/TableOfContents'
import { TocHighlighter } from '@/features/blog/TocHighlighter'
import { buildToc, headingIds, TOC_MIN_HEADINGS } from '@/features/blog/toc'
import { buildMetadata } from '@/features/seo/metadata'
import { JsonLd } from '@/features/seo/JsonLd'
import { blogPostingJsonLd, breadcrumbJsonLd } from '@/features/seo/schema'
import { getPost, getPostSlugs } from '@/sanity/fetch'
import { ROUTES } from '@/sanity/links'

// Unknown slugs must be a real 404 – see /[...slug]/page.tsx.
export const instant = false

export async function generateStaticParams() {
  const slugs = await getPostSlugs()
  return slugs.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: PageProps<'/blog/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) return notFoundMetadata
  return buildMetadata({
    title: post.title,
    description: post.excerpt,
    seo: post.seo,
    path: ROUTES.post(slug),
    article: {
      publishedTime: post.publishedAt,
      modifiedTime: post._updatedAt,
      authors: [post.author.name],
    },
    ownImage: true,
  })
}

export default async function PostPage({ params }: PageProps<'/blog/[slug]'>) {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) notFound()

  const toc = buildToc(post.body)
  const hasToc = toc.length >= TOC_MIN_HEADINGS
  const related = pickRelated([post.picked, post.sameCategory, post.newest])
  const category = post.categories[0]
  const { author } = post

  const path = ROUTES.post(slug)

  return (
    <>
      <JsonLd
        data={[
          blogPostingJsonLd(post, path),
          breadcrumbJsonLd([
            { name: 'Blog', path: BLOG_PATH },
            ...(category ? [{ name: category.title, path: ROUTES.category(category.slug) }] : []),
            { name: post.title },
          ]),
        ]}
      />
      <Section reveal={false} className="pt-8 lg:pt-12" data-smooth-scroll>
        <header className="flex max-w-4xl flex-col gap-6">
          {category && (
            <Link
              href={ROUTES.category(category.slug) as Route}
              className="self-start text-small font-medium text-accent hover:underline"
            >
              {category.title}
            </Link>
          )}
          <h1 className="text-h1 text-balance">{post.title}</h1>
          <p className="max-w-3xl text-lg text-fg-muted">{post.excerpt}</p>
          <div className="flex items-center gap-4 text-small">
            <AuthorAvatar author={author} className="size-12" />
            <p>
              <span className="font-semibold">{author.name}</span>
              <span className="text-fg-muted">, {author.role}</span>
              <br />
              <span className="text-fg-muted">
                <PostDate post={post} />
              </span>
            </p>
          </div>
        </header>
        <SanityImage
          image={post.coverImage}
          sizes="(min-width: 1280px) 1216px, 100vw"
          aspect={16 / 9}
          priority
          className="mt-10 aspect-video w-full rounded-media object-cover"
        />

        <div className="mt-12 lg:mt-16 lg:grid lg:grid-cols-[minmax(0,68ch)_15rem] lg:justify-between lg:gap-16">
          <article className="min-w-0">
            {hasToc && <Toc entries={toc} variant="inline" />}
            <RichText
              value={post.body}
              headingIds={headingIds(post.body)}
              className="text-fg-muted [&_h2]:text-fg [&_h3]:text-fg"
            />

            <aside
              aria-label="About the author"
              className="mt-16 flex flex-col gap-4 rounded-card border border-border bg-surface p-6 sm:flex-row"
            >
              <AuthorAvatar author={author} className="size-16" />
              <div>
                <p className="font-semibold">{author.name}</p>
                <p className="text-small text-fg-muted">{author.role}</p>
                {author.bio && <p className="mt-3 text-small text-fg-muted">{author.bio}</p>}
              </div>
            </aside>

            <aside
              aria-label="Ferrybox"
              className="mt-6 flex flex-col items-start gap-4 rounded-card border border-accent/30 p-6 sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="font-medium text-balance">
                Running client approvals by email? See how Ferrybox handles it.
              </p>
              <ButtonLink href="/book-a-demo" className="shrink-0">
                Book a demo
              </ButtonLink>
            </aside>
          </article>
          {hasToc && (
            <div>
              <Toc entries={toc} variant="sidebar" />
            </div>
          )}
        </div>
      </Section>

      {related.length > 0 && (
        <Section tone="surface">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-h2">Keep reading</h2>
            <Link
              href={BLOG_PATH}
              className="font-medium underline underline-offset-2 hover:text-accent"
            >
              All posts
            </Link>
          </div>
          <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {related.map((other) => (
              <li key={other._id}>
                <PostCard post={other} headingLevel="h3" />
              </li>
            ))}
          </ul>
        </Section>
      )}

      {hasToc && <TocHighlighter ids={toc.map((entry) => entry.id)} />}
      <CopyLinkToast />
    </>
  )
}
