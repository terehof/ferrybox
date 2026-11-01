# Ferrybox

Marketing site for Ferrybox, a client portal for agencies, built as a portfolio piece by
[Sergey Terehov](https://sergeyterehov.com). It shows the parts of a CMS-driven marketing site
that usually go wrong: every page is prerendered and cached until an editor publishes, editors
preview drafts with click-to-edit inside Sanity Studio, a pricing calculator and an
integrations filter run as small islands on static HTML, and the Book a demo form is a Server
Action with Turnstile and Resend. Next.js 16 App Router with Cache Components, Sanity with an
embedded Studio, Tailwind v4, strict TypeScript.

**Live:** https://ferrybox.demo.sergeyterehov.com

> Ferrybox is a fictional company. The product, customers, quotes and numbers are made up;
> every page footer says so.

| Home                                        | Pricing                                           | Studio with the Presentation tool                 |
| ------------------------------------------- | ------------------------------------------------- | ------------------------------------------------- |
| ![Home page](.github/screenshots/home.webp) | ![Pricing page](.github/screenshots/pricing.webp) | ![Sanity Studio](.github/screenshots/studio.webp) |

## Architecture at a glance

**Publishing.** Pages are never rebuilt on a timer. A publish in Sanity fires a webhook, the
handler maps the document to cache tags and expires them; the next visit gets the stale page
while the fresh one renders in the background.

```mermaid
flowchart LR
  editor["Editor publishes<br/>in Sanity Studio"] --> lake[("Sanity<br/>Content Lake")]
  lake -- "GROQ webhook<br/>{ _type, _id, slug, oldSlug }" --> route["/api/revalidate<br/>parseBody: signature check"]
  route --> map["tagsForDocument()<br/>revalidation map"]
  map -- "redirect doc" --> hook["Vercel deploy hook<br/>redirects are compiled in at build"]
  map -- "page, post, story, ..." --> tags["revalidateTag(tag, 'max')<br/>for each tag"]
  tags --> cache[("'use cache' entries<br/>cacheTag + cacheLife('max')")]
  cache --> cdn["Vercel CDN<br/>serves stale, re-renders<br/>in the background"]
  visitor(["Visitor"]) --> cdn
```

**Previewing drafts.** There is no separate preview build. The same cached data functions
branch on `draftMode()`: while prerendering it reads `false`, so visitors keep static pages;
with the draft cookie Next re-runs the function per request, stores nothing, and the drafts
client adds stega so the Presentation tool can map text back to fields.

```mermaid
sequenceDiagram
  actor Editor
  participant Studio as Studio /studio<br/>Presentation tool
  participant Enable as /api/draft-mode/enable
  participant Page as Page (Server Components)
  participant Fetch as fetch.ts<br/>'use cache' functions
  participant Sanity as Sanity API

  Editor->>Studio: open a page in Presentation
  Studio->>Enable: iframe loads ?sanity-preview-secret&pathname
  Enable->>Sanity: validate the secret (read token)
  Enable-->>Page: set draft cookie, redirect to pathname
  Page->>Fetch: getPage(slug)
  Fetch->>Fetch: draftMode() is on, so no cache read or write
  Fetch->>Sanity: drafts perspective, token, stega
  Sanity-->>Fetch: draft content with stega markers
  Fetch-->>Page: uncached result
  Page-->>Studio: HTML + VisualEditing (lazy chunk, draft only)
  Editor->>Studio: edit a field
  Studio-->>Page: mutation event, router.refresh()
```

## Rendering strategy

`cacheComponents: true`: every Sanity read is a `'use cache'` function in
[`src/sanity/fetch.ts`](src/sanity/fetch.ts) with `cacheTag()` and `cacheLife('max')`, so the
static shell of each page is prerendered and served from the CDN. Which document type expires
which tags is in [`src/sanity/revalidation.ts`](src/sanity/revalidation.ts).

| Routes                                                                                                                                                          | Rendering                                                                                                                                                          | Invalidated by                                    |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------- |
| `/`, `/integrations`, `/customers`, `/blog`, `/changelog`, `/book-a-demo`                                                                                       | Static, cached until a tag is revalidated                                                                                                                          | `page:home`, `integrations`, `posts`, `listings`… |
| `/[...slug]` (product, pricing, about, legal), `/integrations/[slug]`, `/customers/[slug]`, `/blog/[slug]`, `/changelog/[slug]`, blog pagination and categories | `generateStaticParams` + `export const instant = false`: known slugs prerendered, new ones render on first hit and are cached; unknown slugs get a real 404 status | `page:<slug>`, `post:<slug>`, … plus list tags    |
| Pricing calculator, integrations filter                                                                                                                         | Client islands on static HTML; the filter keeps state in `?category=&q=` and an inline script applies it before hydration                                          | –                                                 |
| `/sitemap.xml`, `/changelog/rss.xml`, OG images                                                                                                                 | Generated from the same cached functions, so they refresh with the content                                                                                         | `sitemap`, `changelog`, page tags                 |
| Book a demo submit                                                                                                                                              | Server Action (zod, honeypot, fill-time check, Turnstile, Resend)                                                                                                  | –                                                 |
| Draft mode                                                                                                                                                      | Same functions, re-run per request for the editor only, nothing stored                                                                                             | –                                                 |
| `/studio`, `/api/revalidate`, `/api/draft-mode/*`                                                                                                               | Dynamic                                                                                                                                                            | –                                                 |
| Redirects                                                                                                                                                       | Read from Sanity in `next.config.ts` at build; publishing one triggers a redeploy                                                                                  | Vercel deploy hook                                |

## Performance

PageSpeed Insights (lab data, Lighthouse via the PSI API), measured 2026-11-01 on production.
Goal: Core Web Vitals in the good range on mobile (LCP < 2.5 s, CLS < 0.1, INP < 200 ms).

| Template         | URL                      | Mobile | LCP   | CLS | TBT   | Desktop | LCP   | CLS | TBT   |
| ---------------- | ------------------------ | ------ | ----- | --- | ----- | ------- | ----- | --- | ----- |
| Home             | `/`                      | 100    | 0.9 s | 0   | 10 ms | 100     | 0.3 s | 0   | 0 ms  |
| Pricing          | `/pricing`               | 100    | 0.9 s | 0   | 10 ms | 100     | 0.2 s | 0   | 10 ms |
| Integrations     | `/integrations`          | 99     | 0.9 s | 0   | 10 ms | 99      | 0.3 s | 0   | 0 ms  |
| Integration      | `/integrations/slack`    | 100    | 0.8 s | 0   | 30 ms | 100     | 0.2 s | 0   | 0 ms  |
| Customer stories | `/customers`             | 92     | 3.4 s | 0   | 20 ms | 100     | 0.7 s | 0   | 10 ms |
| Customer story   | `/customers/northfold`   | 96     | 2.8 s | 0   | 10 ms | 100     | 0.7 s | 0   | 10 ms |
| Blog             | `/blog`                  | 96     | 2.7 s | 0   | 40 ms | 100     | 0.7 s | 0   | 10 ms |
| Blog post        | `/blog/client-approvals` | 97     | 2.6 s | 0   | 20 ms | 100     | 0.7 s | 0   | 20 ms |
| Changelog        | `/changelog`             | 100    | 0.8 s | 0   | 60 ms | 100     | 0.2 s | 0   | 0 ms  |
| Book a demo      | `/book-a-demo`           | 100    | 0.8 s | 0   | 0 ms  | 100     | 0.2 s | 0   | 40 ms |
| CMS page         | `/about`                 | 100    | 0.8 s | 0   | 10 ms | 100     | 0.2 s | 0   | 40 ms |
| 404              | any unknown URL          | 100    | 0.8 s | 0   | 50 ms | 100     | 0.2 s | 0   | 50 ms |

Accessibility, Best Practices and SEO are 100 on every template (Lighthouse, mobile; the 404
page is skipped, as Lighthouse refuses a 404 status).

The four templates with a cover photo as the LCP element score lower on mobile. In the lab
run the photo itself loads in a few milliseconds; the simulated slow-4G throttling splits
bandwidth between it, the fonts, the framework JS and the viewport link prefetches, so its
estimated finish is late. Serving the photo from the site's own origin and preloading it
moved nothing in A/B runs; turning off link prefetching would, at the cost of slower
navigation, so it stays on. No field data yet (CrUX needs more traffic); INP is field-only.

## What to look at in the code

- [`src/sanity/fetch.ts`](src/sanity/fetch.ts) – every Sanity read as a `'use cache'` function; draft mode branches inside the cache, and page-builder pages pick up the tags of the documents their blocks read.
- [`src/sanity/revalidation.ts`](src/sanity/revalidation.ts) – the document → cache tags map as a pure function, including slug renames; its [test](src/sanity/revalidation.test.ts) fails if a schema type has no entry or the tags drift from `fetch.ts`.
- [`src/app/api/revalidate/route.ts`](src/app/api/revalidate/route.ts) – the webhook handler: signature check, tags or deploy hook, and why `revalidateTag(tag, 'max')` rather than `updateTag`.
- [`src/features/pricing/calculate.ts`](src/features/pricing/calculate.ts) – seat pricing, volume discount, SSO and storage as integer-cent maths, unit-tested and checked against the UI in Playwright.
- [`src/components/blocks/BlockRenderer.tsx`](src/components/blocks/BlockRenderer.tsx) – the page builder: a map from Sanity block `_type` to component, typed against the generated schema types so each component receives exactly its own block shape.
- [`src/app/(site)/book-a-demo/actions.ts`](<src/app/(site)/book-a-demo/actions.ts>) – the Server Action; the logic lives in [`submit.ts`](src/features/demo-form/submit.ts) with Turnstile and Resend injected, so it is tested without network.
- [`src/features/integrations/IntegrationsFilter.tsx`](src/features/integrations/IntegrationsFilter.tsx) – URL-driven filter that toggles server-rendered cards in place: no React re-render per keystroke, and the page stays static.
- [`sanity.config.ts`](sanity.config.ts) + [`src/sanity/presentation.ts`](src/sanity/presentation.ts) – embedded Studio, custom structure, and Presentation tool routing (which document a URL shows, and where each document is used).

## Running locally

Node 24 and pnpm. Create `.env.local` from [`.env.example`](.env.example):

| Variable                                                      | Needed for                                                              |
| ------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET` | Everything – a free Sanity project is enough                            |
| `SANITY_API_WRITE_TOKEN`                                      | `pnpm seed` only (Editor token), never deployed                         |
| `SANITY_API_READ_TOKEN`                                       | Draft mode and the Presentation tool (Viewer token)                     |
| `SANITY_REVALIDATE_SECRET`, `VERCEL_DEPLOY_HOOK_URL`          | The publish webhook                                                     |
| `RESEND_API_KEY`, `DEMO_INBOX`, `DEMO_FROM`                   | Sending demo emails; without a key they are printed to the console      |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`      | Production only; outside it Cloudflare's always-pass test keys are used |
| `NEXT_PUBLIC_SITE_URL`, `ALLOW_INDEXING`                      | Canonical URLs; indexing stays off unless `true` on production          |

```bash
pnpm i
pnpm seed      # idempotent: writes the seed content and images to the dataset
pnpm dev       # http://localhost:3000, Studio at /studio
```

Checks (the same ones CI runs on every push):

```bash
pnpm typecheck && pnpm lint && pnpm format:check
pnpm test      # vitest: pricing, revalidation map, form, SEO, pagination, TOC, RSS…
pnpm test:e2e  # Playwright smoke tests; builds and starts the app on port 3100
```

`PLAYWRIGHT_BASE_URL=https://ferrybox.demo.sergeyterehov.com pnpm test:e2e` runs them against
the live site instead.

## Publish webhook

Sanity project → API → Webhooks: URL `https://<site>/api/revalidate`, trigger on create, update
and delete, drafts and versions off, HTTP POST, secret = `SANITY_REVALIDATE_SECRET`.

```groq
// Filter
_type in ["siteSettings", "listingSettings", "page", "post", "author", "category", "customerStory", "integration", "integrationCategory", "changelogEntry", "pricingPlan", "pricingFeature", "testimonial", "redirect"]

// Projection
{ _type, _id, "slug": slug.current, "oldSlug": before().slug.current }
```
