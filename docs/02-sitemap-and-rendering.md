# 02 – Sitemap, routes and rendering strategy

## Rendering model in one paragraph

The site is a content site: every public page is **prerendered at build time and cached indefinitely**, then **revalidated on demand** when an editor publishes in Sanity (webhook → `revalidateTag`). There is no time-based ISR on content – a page changes exactly when its content changes, and never otherwise. Only three things are dynamic: **draft mode** (editors previewing unpublished content), the **Book a demo Server Action**, and the **Studio**. Interactivity (pricing calculator, integrations filter) runs in small client islands on top of static HTML, so filter state lives in the URL without making the page dynamic.

We use **Cache Components** (`cacheComponents: true` in `next.config.ts`): data functions are marked `'use cache'`, tagged with `cacheTag()` and given `cacheLife('max')`. With Partial Prerendering the static shell of every page ships from the CDN; anything that needs request data (search params in client islands, draft mode) sits behind a `<Suspense>` boundary. If the installed Next.js version doesn't support this cleanly, fall back to `fetch` with `{ cache: 'force-cache', next: { tags } }` – the tag scheme below stays identical.

Glossary used in the table:
- **Static + tags** – prerendered at build, cached forever, invalidated by tag on publish.
- **SSG params** – the route uses `generateStaticParams` to prerender every slug; unknown slugs render on first request and then cache (`dynamicParams = true`), so a newly published post works before the next deploy.
- **Dynamic** – rendered per request.

## Routes (MVP)

| Route | Source | Rendering | Cache tags | Why |
|---|---|---|---|---|
| `/` | `page` (home, referenced from `siteSettings`) | Static + tags | `page:home`, `settings` | Highest-traffic page, must be instant |
| `/[...slug]` | `page` documents (product, pricing, about, security, legal/privacy, legal/terms) | SSG params + tags | `page:<slug>`, `settings` | One page-builder template for every marketing page; editors add pages without a deploy |
| `/pricing` | `page` with slug `pricing` via `[...slug]` + `pricingPlan` docs | Static + tags; calculator and toggle are client islands | `page:pricing`, `pricing` | Prices change rarely; toggle/calculator need no server |
| `/integrations` | `integration`, `integrationCategory`, `listingSettings` | Static + tags; filter/search is a client island reading `?category=&q=` | `integrations`, `listings` | ~30 items – filtering the full list client-side is faster than a server round-trip and keeps the page static and CDN-cached |
| `/integrations/[slug]` | `integration` | SSG params + tags | `integration:<slug>` | |
| `/customers` | `customerStory`, `listingSettings` | Static + tags | `customers`, `listings` | |
| `/customers/[slug]` | `customerStory` | SSG params + tags | `customer:<slug>` | |
| `/blog` | `post`, `category`, `listingSettings` | Static + tags | `posts`, `listings` | Page 1 of the index |
| `/blog/page/[page]` | `post` | SSG params (all pages) + tags | `posts` | Path-based pagination (not `?page=`) so every page is a static, crawlable URL. `/blog/page/1` → 308 to `/blog` |
| `/blog/category/[category]` | `post`, `category` | SSG params + tags | `posts`, `category:<slug>` | Category page 1 |
| `/blog/category/[category]/page/[page]` | `post` | SSG params + tags | `posts` | |
| `/blog/[slug]` | `post`, `author`, `category` | SSG params + tags | `post:<slug>`, `posts` (for related posts) | TOC is built at render time from the Portable Text headings – no client JS |
| `/changelog` | `changelogEntry` | Static + tags | `changelog` | All entries on one page, newest first, grouped by month (pagination in phase 2 if > 30 entries) |
| `/changelog/[slug]` | `changelogEntry` | SSG params + tags | `changelog` | Permalink per release – the RSS items link here |
| `/changelog/rss.xml` | `changelogEntry` | Route handler, cached + tags | `changelog` | RSS 2.0, regenerated when an entry is published |
| `/book-a-demo` | `listingSettings` (copy) | Static page + Server Action | `listings` | The form shell is static; submission is a Server Action (dynamic by nature). Turnstile script loads only when the user reaches the last step |
| `/sitemap.xml` | All routable docs | `app/sitemap.ts`, cached + tags | `sitemap` | Rebuilt on any publish |
| `/robots.txt` | env | `app/robots.ts`, static | – | Disallow `/studio`, `/api`; disallow all on non-production deployments |
| `opengraph-image` per template | doc title + type | `next/og`, static per slug | same as page | Generated once per slug, cached |
| `/studio/[[...tool]]` | Sanity Studio | Client-rendered, `noindex` | – | Embedded Studio – editors use the same domain, needed for Presentation tool |
| `/api/draft-mode/enable` | – | Dynamic route handler | – | `defineEnableDraftMode` from `next-sanity/draft-mode`; validates the preview secret |
| `/api/draft-mode/disable` | – | Dynamic route handler | – | Exits draft mode, redirects back |
| `/api/revalidate` | Sanity webhook | Dynamic route handler | – | Verifies signature, maps the document to tags, calls `revalidateTag` |
| `not-found` | `siteSettings` | Static | `settings` | Custom 404 with search-free helpful links |

### Draft mode

When draft mode is on, every page that reads Sanity data becomes dynamic for that editor only:
- `draftMode()` is read **outside** the cached functions (it's request data). If enabled, data goes through a non-cached fetch with `perspective: 'drafts'`, `useCdn: false`, the read token and `stega` encoding on. If disabled, the cached function is used.
- `<VisualEditing />` and a small "Preview mode – exit" banner render only in draft mode (dynamic import, zero JS for visitors).
- Draft responses are never stored in the shared cache.

## Routes (phase 2)

| Route | Rendering | Notes |
|---|---|---|
| `/careers` | Static + `cacheLife('hours')` + tag `jobs` | Jobs from a mock ATS JSON API (`/api/mock-ats/jobs` or an external mock); time-based because the ATS has no webhook – the honest choice for third-party data |
| `/careers/[slug]` | SSG params, same cache | Application form: Server Action + file upload (CV as Resend attachment) |
| `/blog/author/[slug]` | SSG params + tags | Author bio + posts |
| `/blog/rss.xml` | Route handler + tags | |
| Blog search | Client island over a prebuilt index, or a Sanity GROQ text query via route handler | |

## Revalidation map

The webhook handler receives `{ _type, slug, _id }` (GROQ projection configured in the webhook) and revalidates:

| Document type | Tags revalidated |
|---|---|
| `page` | `page:<slug>`, `sitemap` (the home page's slug is `home`, so its own edit hits `page:home`) |
| `siteSettings` | `settings` (header, footer and 404 on every page) |
| `listingSettings` | `listings` |
| `post` | `post:<slug>`, `posts`, `sitemap` |
| `author` | `posts` (author data is denormalised into post lists and pages) |
| `category` | `category:<slug>`, `posts`, `sitemap` (category pages are routes) |
| `integration` | `integration:<slug>`, `integrations`, `customers` (story pages list the integrations used), `sitemap` |
| `integrationCategory` | `integrations` (no route of its own; the directory filters by `?category=`) |
| `customerStory` | `customer:<slug>`, `customers`, `page:home` (logo cloud / featured story), `sitemap` |
| `changelogEntry` | `changelog`, `sitemap` |
| `pricingPlan` | `pricing`, `integrations`, `customers` (integration cards and story pages show the plan name) |
| `pricingFeature` | `pricing` |
| `testimonial` | `testimonials` |
| `redirect` | triggers a Vercel **Deploy Hook** (redirects are compiled into `next.config.ts` at build – see 07) |

The map lives in `src/sanity/revalidation.ts` (`tagsForDocument`). Its test fails if a schema document type has no entry, or if the tags it emits and the `cacheTag()` calls in `src/sanity/fetch.ts` drift apart.

Slug changes: the webhook projection includes the previous slug (`before().slug.current`) so both old and new tags are revalidated. Internal links are dereferenced to the target's slug wherever they appear, so renaming a link target (`page`, `post`, `customerStory`, `integration`, `changelogEntry`) also revalidates `settings`, `pages` (every page-builder page), `pricing`, `posts`, `customers`, `integrations`, `changelog` and `listings`. Rare, and revalidation is lazy, so it's cheap.

Page-builder pages also carry the tags of the documents their blocks read (`getPage` adds `customers` for a logo cloud, `testimonials` and `customers` for a testimonial (its company is a story), `integrations`, `pricing`), so a changed quote or plan updates every page that shows it.

Rule of thumb for adding a new query: every cached data function must call `cacheTag()` with at least one tag from this table. A unit test asserts that every document type in the schema has an entry in the revalidation map.
