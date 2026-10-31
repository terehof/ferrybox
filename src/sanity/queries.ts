import { defineQuery } from 'next-sanity'

// Shared projections. Links are dereferenced to { _type, slug } so `resolveHref` can build the URL.
const INTERNAL = `"internal": internal->{_type, "slug": slug.current}`
const LINK = `{type, path, external, anchor, openInNewTab, ${INTERNAL}}`
const CTA = `{_key, label, style, link ${LINK}}`
const NAV = `{_key, label, link ${LINK}}`
const IMAGE = `{asset, alt, decorative, caption, hotspot, crop}`
const MARK_DEFS = `markDefs[]{..., ${INTERNAL}}`
const PORTABLE_TEXT = `[]{
  ...,
  ${MARK_DEFS},
  _type == "callout" => {..., body[]{..., ${MARK_DEFS}}}
}`
const STORY_LOGO = `{_id, companyName, "slug": slug.current, logo}`
const INTEGRATION_CARD = `{
  _id, name, "slug": slug.current, shortDescription, status, logo,
  "category": category->{title, "slug": slug.current},
  "plan": minPlan->{name, "slug": slug.current}
}`
const BY_CATEGORY = `order(category->order asc, name asc)`
const STORY_CARD = `{
  _id, title, companyName, "slug": slug.current, logo, industry, teamSize,
  coverImage ${IMAGE}, headlineStat{value, label}
}`
// Featured first, then the newest customers.
const STORY_ORDER = `order(featured desc, customerSince desc)`

const PAGE_BUILDER = `pageBuilder[]{
  ...,
  _type == "hero" => {..., ctas[]${CTA}, media{..., image ${IMAGE}}},
  _type == "featureSplit" => {..., cta ${CTA}, media{..., image ${IMAGE}}},
  _type == "ctaBanner" => {..., ctas[]${CTA}},
  _type == "integrationsShowcase" => {
    ...,
    link ${CTA},
    "integrations": *[_type == "integration" && featured] | ${BY_CATEGORY} ${INTEGRATION_CARD}
  },
  _type == "logoCloud" => {
    ...,
    "stories": select(
      source == "manual" => logos[]->${STORY_LOGO},
      *[_type == "customerStory"] | order(customerSince asc) ${STORY_LOGO}
    )
  },
  _type == "customerStoriesGrid" => {
    ...,
    "stories": select(
      mode == "manual" => stories[]->${STORY_CARD},
      *[_type == "customerStory"] | ${STORY_ORDER}[0...3] ${STORY_CARD}
    )
  },
  _type == "testimonialBlock" => {
    ...,
    testimonial->{
      quote, personName, personRole, avatar ${IMAGE},
      company->{companyName, "slug": slug.current, logo}
    }
  },
  _type == "faq" => {..., items[]{..., answer ${PORTABLE_TEXT}}},
  _type == "richText" => {..., body ${PORTABLE_TEXT}}
}`

export const SETTINGS_QUERY = defineQuery(`*[_type == "siteSettings"][0]{
  title,
  description,
  "homeSlug": homePage->slug.current,
  announcement{enabled, text, link ${NAV}},
  headerNav[]${NAV},
  headerCta ${CTA},
  footerColumns[]{_key, title, links[]${NAV}},
  disclaimer ${PORTABLE_TEXT},
  notFound{heading, text, links[]${NAV}},
  defaultSeo,
  organization
}`)

export const PAGE_QUERY = defineQuery(`*[_type == "page" && slug.current == $slug][0]{
  _id,
  title,
  "slug": slug.current,
  seo,
  ${PAGE_BUILDER}
}`)

/** Every page-builder page except the home page, which is served at `/`. */
export const PAGE_SLUGS_QUERY = defineQuery(`*[
  _type == "page" && defined(slug.current) && _id != *[_type == "siteSettings"][0].homePage._ref
].slug.current`)

export const PRICING_QUERY = defineQuery(`{
  "plans": *[_type == "pricingPlan"] | order(order asc){
    _id, name, "slug": slug.current, tagline, isCustom, priceMonthly, priceAnnual,
    minSeats, maxSeats, highlights, badge, cta ${CTA}
  },
  "features": *[_type == "pricingFeature"] | order(order asc){
    _id, group, label, tooltip,
    values[]{_key, "plan": plan._ref, included, text}
  }
}`)

export const INTEGRATIONS_QUERY = defineQuery(`{
  "categories": *[_type == "integrationCategory"] | order(order asc){
    _id, title, "slug": slug.current
  },
  "integrations": *[_type == "integration"] | ${BY_CATEGORY} ${INTEGRATION_CARD},
  "copy": *[_type == "listingSettings"][0].integrations{
    heading, intro, emptyStateText, bottomHeading, bottomText, bottomCta ${CTA}, seo
  }
}`)

export const INTEGRATION_QUERY = defineQuery(`*[_type == "integration" && slug.current == $slug][0]{
  ...${INTEGRATION_CARD},
  brandColor, setupType, capabilities, setupSteps, seo,
  overview ${PORTABLE_TEXT},
  "related": *[
    _type == "integration" && category._ref == ^.category._ref && _id != ^._id
  ] | order(featured desc, name asc)[0...3] ${INTEGRATION_CARD}
}`)

export const INTEGRATION_SLUGS_QUERY = defineQuery(
  `*[_type == "integration" && defined(slug.current)].slug.current`,
)

export const CUSTOMER_STORIES_QUERY = defineQuery(`{
  "stories": *[_type == "customerStory"] | ${STORY_ORDER} ${STORY_CARD},
  "copy": *[_type == "listingSettings"][0].customers{heading, intro, seo}
}`)

export const BOOK_DEMO_QUERY = defineQuery(`*[_type == "listingSettings"][0].bookDemo{
  heading, intro, bullets, successText, seo,
  testimonial->{
    quote, personName, personRole, avatar ${IMAGE},
    company->{companyName, "slug": slug.current}
  }
}`)

export const CUSTOMER_STORY_QUERY =
  defineQuery(`*[_type == "customerStory" && slug.current == $slug][0]{
  ...${STORY_CARD},
  _createdAt, _updatedAt, location, customerSince, stats, seo,
  "plan": plan->{name, "slug": slug.current},
  "integrations": integrationsUsed[]->{_id, name, "slug": slug.current},
  quote{text, personName, personRole, personAvatar ${IMAGE}},
  body ${PORTABLE_TEXT},
  "more": *[_type == "customerStory" && _id != ^._id] | ${STORY_ORDER}[0...2] ${STORY_CARD}
}`)

export const CUSTOMER_STORY_SLUGS_QUERY = defineQuery(
  `*[_type == "customerStory" && defined(slug.current)].slug.current`,
)

const POST_CARD = `{
  _id, title, "slug": slug.current, excerpt, publishedAt,
  coverImage ${IMAGE},
  "readingTime": round(length(pt::text(body)) / 5 / 220),
  "author": author->{name, avatar ${IMAGE}},
  "categories": categories[]->{title, "slug": slug.current}
}`
const POST_ORDER = `order(publishedAt desc)`
const BLOG_CATEGORIES = `"categories": *[_type == "category"] | order(order asc){
  _id, title, "slug": slug.current, description
}`

/** The index: the latest featured post on top, every other post in the paginated grid. */
export const BLOG_INDEX_QUERY = defineQuery(`{
  ${BLOG_CATEGORIES},
  "featured": *[_type == "post" && featured] | ${POST_ORDER}[0] ${POST_CARD},
  "posts": *[
    _type == "post" && _id != *[_type == "post" && featured] | ${POST_ORDER}[0]._id
  ] | ${POST_ORDER} ${POST_CARD},
  "copy": *[_type == "listingSettings"][0].blog{heading, intro, seo}
}`)

export const BLOG_CATEGORY_QUERY = defineQuery(`{
  ${BLOG_CATEGORIES},
  "category": *[_type == "category" && slug.current == $slug][0]{title, "slug": slug.current, description},
  "posts": *[
    _type == "post" && $slug in categories[]->slug.current
  ] | ${POST_ORDER} ${POST_CARD}
}`)

/** Related posts: the editor's picks, else posts sharing a category, topped up with the newest. */
export const POST_QUERY = defineQuery(`*[_type == "post" && slug.current == $slug][0]{
  ...${POST_CARD},
  _updatedAt, seo,
  "author": author->{name, role, bio, avatar ${IMAGE}},
  body ${PORTABLE_TEXT},
  "picked": relatedPosts[]->${POST_CARD},
  "sameCategory": *[
    _type == "post" && _id != ^._id && references(^.categories[]._ref)
  ] | ${POST_ORDER}[0...3] ${POST_CARD},
  "newest": *[_type == "post" && _id != ^._id] | ${POST_ORDER}[0...3] ${POST_CARD}
}`)

export const POST_SLUGS_QUERY = defineQuery(
  `*[_type == "post" && defined(slug.current)].slug.current`,
)

/** Every category with its post count, for the category pages' static params. */
export const BLOG_CATEGORY_SLUGS_QUERY =
  defineQuery(`*[_type == "category" && defined(slug.current)]{
  "slug": slug.current,
  "count": count(*[_type == "post" && references(^._id)])
}`)

const CHANGELOG_ENTRY = `{
  _id, title, "slug": slug.current, date, types, summary,
  image ${IMAGE},
  body ${PORTABLE_TEXT}
}`
const CHANGELOG_ORDER = `order(date desc, _createdAt desc)`

/** Every entry, newest first – the listing page and the RSS feed share it. */
export const CHANGELOG_QUERY = defineQuery(`{
  "entries": *[_type == "changelogEntry" && defined(slug.current)] | ${CHANGELOG_ORDER} ${CHANGELOG_ENTRY},
  "copy": *[_type == "listingSettings"][0].changelog{heading, intro, seo}
}`)

/** One entry plus its neighbours: `newer` is the next release, `older` the previous one. */
export const CHANGELOG_ENTRY_QUERY =
  defineQuery(`*[_type == "changelogEntry" && slug.current == $slug][0]{
  ...${CHANGELOG_ENTRY},
  _updatedAt,
  "newer": *[_type == "changelogEntry" && defined(slug.current) && date > ^.date]
    | order(date asc)[0]{title, "slug": slug.current},
  "older": *[_type == "changelogEntry" && defined(slug.current) && date < ^.date]
    | order(date desc)[0]{title, "slug": slug.current}
}`)

export const CHANGELOG_SLUGS_QUERY = defineQuery(
  `*[_type == "changelogEntry" && defined(slug.current)].slug.current`,
)

const SITEMAP_DOC = `{"slug": slug.current, _updatedAt}`
const INDEXABLE = `defined(slug.current) && seo.noIndex != true`

/** Every published URL with its last change, for app/sitemap.ts. */
export const SITEMAP_QUERY = defineQuery(`{
  "homeSlug": *[_type == "siteSettings"][0].homePage->slug.current,
  "listingsUpdatedAt": *[_type == "listingSettings"][0]._updatedAt,
  "pages": *[_type == "page" && ${INDEXABLE}] ${SITEMAP_DOC},
  "posts": *[_type == "post" && ${INDEXABLE}] ${SITEMAP_DOC},
  "categories": *[_type == "category" && defined(slug.current)] ${SITEMAP_DOC},
  "stories": *[_type == "customerStory" && ${INDEXABLE}] ${SITEMAP_DOC},
  "integrations": *[_type == "integration" && ${INDEXABLE}] ${SITEMAP_DOC},
  "changelog": *[_type == "changelogEntry" && defined(slug.current)] ${SITEMAP_DOC}
}`)
