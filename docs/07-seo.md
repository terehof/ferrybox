# 07 – SEO

## Indexing policy

- **Production** (`VERCEL_ENV === 'production'` **and** `ALLOW_INDEXING=true`): indexable. The site is honest about being fictional (footer disclaimer on every page, About page section), and a noindexed site loses Lighthouse SEO points for no gain. `ALLOW_INDEXING=true` is set on Vercel for Production.
- **Everything else** (previews, local builds, or production without the flag): `robots.txt` disallows everything **and** every response carries `X-Robots-Tag: noindex, nofollow` (set in `next.config.ts` `headers()`). Vercel preview URLs must never get indexed.
- `/studio` and `/api/*`: disallowed in robots, `noindex` meta on the Studio page.

## Metadata

All via the Metadata API – no manual `<head>` tags.

- Root layout `metadata`:
  - `metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL)`
  - `title: { default: 'Ferrybox – The client portal for agencies', template: '%s | Ferrybox' }`
  - `description` from `siteSettings.description`
  - `openGraph: { siteName: 'Ferrybox', type: 'website', locale: 'en_US' }`, `twitter: { card: 'summary_large_image' }`
  - `icons` (favicon.svg, apple-touch-icon), `manifest` (`app/manifest.ts`), `alternates.types` for the changelog RSS on `/changelog`
- Every route exports `generateMetadata` built by one helper `buildMetadata({ doc, path, fallback })`:
  - `title`: `seo.title` → document title
  - `description`: `seo.description` → excerpt / shortDescription / summary → `siteSettings.description`
  - `alternates.canonical`: the clean path (no query string, no trailing slash)
  - `robots`: `{ index: false }` when `seo.noIndex` or indexing is off (see above)
  - `openGraph.images`: `seo.ogImage` (Sanity CDN, 1200×630 crop) → generated `opengraph-image`
  - `openGraph.type: 'article'` + `publishedTime`, `modifiedTime`, `authors` for posts and stories
- Metadata fetches reuse the same cached data function as the page (deduplicated, same tags).

## Canonicals and URL rules

- No trailing slashes (`trailingSlash: false`, Next default). Lowercase slugs enforced by Sanity validation.
- `/integrations?category=…&q=…` → canonical `/integrations`.
- `/pricing?billing=monthly&seats=…` → canonical `/pricing`.
- Paginated pages: self-canonical (`/blog/page/2` canonical is itself, not page 1). Titles include "– Page 2".
- `/blog/page/1` → 308 to `/blog` (in the route, via `permanentRedirect`).
- `www` → apex and HTTP → HTTPS are handled by Vercel domain settings.

## Open Graph images

Generated with `next/og` (`ImageResponse`) via `opengraph-image.tsx` files, 1200×630, PNG:

| Template | Layout |
|---|---|
| Default (root) | Logo, tagline "Get work across.", wave lines, ink background |
| Page | Page title, eyebrow from first hero block |
| Post | Category, title (max 3 lines, auto-shrink), author name + avatar, reading time |
| Customer story | Customer logo, headline stat in large type, title |
| Integration | "Ferrybox + {Name}" with both logos |
| Changelog entry | Date, type badges, title |

- Fonts loaded from local files (Bricolage Grotesque 700, Geist 500) with `readFile`, not fetched from Google at render time.
- Background: `brand/images/og-background.png` if generated, otherwise drawn with SVG.
- Statically generated per slug (`generateStaticParams` is shared with the page). Editors can override with `seo.ogImage`.
- `twitter-image` re-exports the OG image.

## Structured data (JSON-LD)

Rendered by a `<JsonLd data={…} />` server component (typed with `schema-dts`), escaped safely (`<` replaced).

| Page | Types |
|---|---|
| All | `Organization` (name, url, logo, sameAs) + `WebSite` on home only |
| Pricing | `SoftwareApplication` with `applicationCategory: 'BusinessApplication'`, `operatingSystem: 'Web'`, `offers` as `AggregateOffer` (lowPrice 0, highPrice agency monthly, priceCurrency USD) |
| Pages with `faq` block | `FAQPage` |
| Post | `BlogPosting` (headline, image, datePublished, dateModified, author `Person`, publisher) + `BreadcrumbList` |
| Customer story | `Article` + `BreadcrumbList` |
| Integration | `BreadcrumbList` |
| Changelog entry | `BlogPosting` (lightweight) |

No `Review`/`AggregateRating` markup – fictional reviews in structured data would be misleading.

Validated with Google's Rich Results Test before launch (screenshot into the README).

## Sitemap and robots

- `app/sitemap.ts`: one sitemap (well under 50k URLs). Includes all `page` docs (except `noIndex`), posts, blog pagination and category pages, customer stories, integrations, changelog entries, and template routes. `lastModified` = `_updatedAt` of the document (or the newest item for listings). No `priority`/`changefreq` (ignored by Google).
- Cached with tag `sitemap`; revalidated on any publish.
- `app/robots.ts`: production → allow all, disallow `/studio`, `/api/`; sitemap URL. Non-production → disallow `/`.

## Redirects

- Managed in Sanity (`redirect` documents) so marketing can fix URLs without a developer.
- `next.config.ts` `async redirects()` fetches them at build time with a plain Sanity client (published perspective, CDN) and maps them to `{ source, destination, permanent }`. Static and zero runtime cost.
- Publishing a redirect triggers a Vercel Deploy Hook (via the revalidate webhook) – new redirects go live in ~1 minute.
- Hard-coded redirects that should never be edited live in code next to them (e.g. `/demo` → `/book-a-demo`, `/feed` → `/changelog/rss.xml`).
- Seed includes 3 example redirects to demonstrate (`/features` → `/product`, `/stories/:slug` → `/customers/:slug`, `/blog/approval-reminders` → `/blog/client-approvals`).

## On-page

- Exactly one `h1` per page (hero or template title). Heading levels not skipped (Sanity validation + a Playwright check in phase 2).
- Descriptive link text (no "click here"); internal links with `next/link`.
- Images: required alt (decorative flag for pure decoration), `width`/`height` always set, `sizes` on responsive images.
- `lang="en"` on `<html>`.
- Breadcrumb UI on posts, stories and integrations matches the BreadcrumbList markup.
- RSS discoverable from `/changelog` (and blog RSS in phase 2).

## Launch checklist

- [ ] Search Console property for the subdomain, sitemap submitted
- [ ] Rich Results Test passes for pricing, a post, a story
- [ ] OG previews checked (opengraph.xyz or LinkedIn Post Inspector) for home, a post, a story
- [ ] Preview deployments return `X-Robots-Tag: noindex, nofollow`; production does not
- [ ] 404 returns status 404, redirects return 308
- [ ] No stega characters in production HTML
