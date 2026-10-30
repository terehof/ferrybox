# 04 – Sanity content model

Studio is embedded at `/studio` (`sanity.config.ts` at the repo root, schemas in `src/sanity/schemaTypes`). Types are generated with **Sanity TypeGen** from schemas and `defineQuery` GROQ queries – no hand-written content types. One dataset: `production` (public read, writes only via token).

Conventions:
- Every schema uses `defineType` / `defineField` / `defineArrayMember`, an `icon` and a `preview`.
- Required fields use `validation: (r) => r.required()`. Soft limits use `.warning()` so editors aren't blocked.
- Slugs: `source: 'title'`, `maxLength: 96`, `isUnique` default; validation rejects uppercase and leading/trailing slashes.
- Every image field is the `accessibleImage` object (alt required unless marked decorative).
- Field groups (`content`, `seo`, `settings`) on long documents.

## Shared objects

| Object | Fields | Validation |
|---|---|---|
| `seo` | `title` (string), `description` (text, 2 rows), `ogImage` (image), `noIndex` (boolean) | title ≤ 60 (warning), description 70–160 (warning). Falls back to document title/excerpt when empty |
| `link` | `type` (`internal` \| `path` \| `external` \| `anchor`), `internal` (reference to `page`, `post`, `customerStory`, `integration`, `changelogEntry`), `path` (string starting with `/` – for routes without a document: listings, `/book-a-demo?plan=…`, `/pricing#free`), `external` (url), `anchor` (string), `openInNewTab` (boolean) | Exactly the field matching `type` is required; external must be `https:` or `mailto:` |
| `cta` | `label` (string), `link` (`link`), `style` (`primary` \| `secondary` \| `ghost`) | label 2–30 chars, required |
| `accessibleImage` | `asset`, `hotspot`, `alt` (string), `decorative` (boolean), `caption` (string) | `alt` required unless `decorative`; alt ≤ 140 |
| `portableText` | Blocks: normal, h2, h3, h4, blockquote; lists: bullet, number; marks: strong, em, code, `link` annotation; custom: `accessibleImage`, `callout` (`tone`: tip \| note \| warning, `body`), `codeBlock` (`language`, `code`, `filename`) | No h1 (the page title is the h1). Warn if a heading level is skipped (custom validation) |
| `portableTextSimple` | Normal text, lists, marks and links – no headings, images or custom blocks | For FAQ answers, callouts and the footer disclaimer |
| `blockMedia` | `kind` (`image` \| `productMock`), `image` (`accessibleImage`), `productMock` (enum) | The field matching `kind` is required |
| `navItem` | `label`, `link` | label ≤ 30, both required |
| `stat` | `value` (string, e.g. "4.1 days"), `label` (string), `footnote` (string) | value ≤ 12 chars, label ≤ 60 |

## Documents

### Singletons

Singletons are enforced in the Studio structure (fixed document IDs, no create/delete actions).

**`siteSettings`** (id `siteSettings`)
- `title` (string, required), `description` (text, required), `homePage` (reference → `page`, required)
- `announcement` (object: `enabled`, `text`, `link`)
- `headerNav` (array of `navItem` = `label` + `link`, max 7), `headerCta` (`cta`)
- `footerColumns` (array of {`title`, `links`: array of `navItem`}, max 4)
- `defaultSeo` (`seo`), `organization` (object: `name`, `logo`, `sameAs` urls) – for JSON-LD
- `notFound` (object: `heading`, `text`, `links`)
- `disclaimer` (`portableTextSimple`) – rendered in the footer

**`listingSettings`** (id `listingSettings`) – copy for template routes
- One object field per listing: `integrations`, `customers`, `blog`, `changelog`, `bookDemo`. Each: `heading`, `intro`, `seo`, plus listing-specific extras (e.g. `bookDemo.bullets`, `bookDemo.testimonial` reference, `bookDemo.successText`; `integrations.emptyStateText`, `integrations.bottomCta`).

### Pages

**`page`** – any page-builder page
- `title` (string, required), `slug` (slug, required; supports nested paths like `legal/privacy` – custom slugify that keeps `/`)
- `pageBuilder` (array of blocks below, required, min 1)
- `seo` (`seo`)
- Preview: title + slug; Presentation tool location resolver maps to `/{slug}` (home → `/`)

### Collections

**`post`**
- `title` (required, ≤ 90), `slug`, `excerpt` (text, required, 120–200 chars), `coverImage` (`accessibleImage`, required)
- `author` (reference → `author`, required), `categories` (array of references → `category`, 1–2)
- `publishedAt` (datetime, required), `featured` (boolean)
- `body` (`portableText`, required)
- `relatedPosts` (array of references → `post`, max 3; optional override)
- `seo`
- Orderings: publishedAt desc. Reading time is computed in GROQ (`round(length(pt::text(body)) / 5 / 220)`).

**`author`** – `name`, `slug`, `role`, `avatar` (`accessibleImage`), `bio` (text ≤ 280), `social` (array of url)

**`category`** – `title`, `slug`, `description` (text, used on category pages and meta description), `order` (number)

**`customerStory`**
- `title` (required – the story headline), `slug`, `companyName` (required), `logo` (image, SVG, required), `coverImage` (`accessibleImage`, required)
- `industry` (string list: Design studio, Branding agency, Video production, Web development, Marketing agency, Product consultancy), `teamSize` (string, e.g. "24 people"), `location` (string), `plan` (reference → `pricingPlan`), `customerSince` (date)
- `headlineStat` (`stat`, required – used on cards), `stats` (array of `stat`, exactly 3)
- `quote` (object: `text` ≤ 280, `personName`, `personRole`, `personAvatar`)
- `integrationsUsed` (array of references → `integration`)
- `body` (`portableText`, required)
- `featured` (boolean), `seo`

**`integration`**
- `name` (required), `slug`, `logo` (image, SVG, required), `brandColor` (string hex, used for the detail page accent ring; validated `/^#[0-9A-F]{6}$/i`)
- `category` (reference → `integrationCategory`, required)
- `shortDescription` (string, required, 40–120 chars – card text and meta description)
- `overview` (`portableText`), `capabilities` (array of string, 3–6), `setupSteps` (array of string, 2–5)
- `setupType` (`native` \| `zapier` \| `api`), `status` (`available` \| `beta` \| `comingSoon`), `minPlan` (reference → `pricingPlan`)
- `featured` (boolean – shown on home), `seo`

**`integrationCategory`** – `title`, `slug`, `order`

**`changelogEntry`**
- `title` (required), `slug`, `date` (date, required), `types` (array of `new` \| `improved` \| `fixed`, min 1)
- `summary` (text ≤ 200 – used in RSS description and meta), `image` (`accessibleImage`, optional), `body` (`portableText`, required)
- Ordering: date desc

**`pricingPlan`**
- `name` (required), `slug` (`free`, `studio`, `agency`, `enterprise`), `order` (number), `tagline` (string ≤ 80)
- `priceMonthly` (number, USD per seat; null for Enterprise), `priceAnnual` (number, USD per seat per month billed annually)
- `minSeats` (number), `maxSeats` (number, optional), `isCustom` (boolean – Enterprise)
- `highlights` (array of string, 4–7 – the card bullets), `cta` (`cta`), `badge` (string, e.g. "Most popular")
- Validation: `priceAnnual < priceMonthly` when both set

**`pricingFeature`** – rows of the comparison table
- `group` (string list: Portals & branding, Review & approvals, Files & delivery, Billing, Security & admin, Support), `label`, `tooltip` (string, optional), `order`
- `values` (array of {`plan`: reference → `pricingPlan`, `included`: boolean, `text`: string, optional}) – custom validation: one entry per plan, no duplicates. Sanity can't store a boolean-or-string field, so the text is a separate optional field
- Rendered: `text` set → text; otherwise included → check icon with `aria-label="Included"`, not included → dash with `aria-label="Not included"`

**`testimonial`** – `quote` (≤ 280), `personName`, `personRole`, `company` (reference → `customerStory`, optional), `avatar`

**`redirect`**
- `source` (string, must start with `/`, no domain), `destination` (string, path or https URL), `permanent` (boolean, default true)
- Validation: unique source (custom async validation via GROQ), source ≠ destination, no chains (warning if destination is another redirect's source)

## Page-builder blocks

All blocks share an optional `anchorId` (string, for `#links`) and `theme` (`default` \| `muted` \| `dark`) field. Each block is one React Server Component in `src/components/blocks/`, registered in a typed map `blockComponents: Record<BlockType, Component>`; an unknown block type renders nothing in production and a visible warning box in draft mode.

| Block | Fields | Notes |
|---|---|---|
| `hero` | `variant` (`centered` \| `split`), `eyebrow`, `heading` (required, ≤ 80), `subheading` (≤ 220), `ctas` (array of `cta`, max 2), `note` (string), `media` (`blockMedia`: `kind` image \| productMock, then `image` or `productMock` enum `portal`/`review`/`approvals`/`invoice`) | h1 always; only one hero per page (page-level validation) |
| `logoCloud` | `heading`, `source` (`allCustomers` \| `manual`), `logos` (array of references → `customerStory`, when manual), `compact` (boolean) | |
| `featureSplit` | `eyebrow`, `heading`, `text`, `bullets` (array of string, max 5), `media` (same as hero), `reverse` (boolean), `cta` | |
| `featureGrid` | `heading`, `intro`, `columns` (2 \| 3 \| 4), `items` (array of {`icon` (enum from the icon set), `title`, `text`}, 2–12) | |
| `stats` | `heading`, `items` (array of `stat`, 2–4), `footnote` | |
| `testimonialBlock` | `testimonial` (reference → `testimonial`) | Named `testimonialBlock` because the `testimonial` document type already uses the name |
| `integrationsShowcase` | `heading`, `text`, `link` (`cta`), `limit` (number, default 12) | Auto-selects `featured` integrations |
| `customerStoriesGrid` | `heading`, `mode` (`featured` \| `manual`), `stories` (refs, max 3) | |
| `pricingTable` | `heading`, `defaultBilling` (`annual` \| `monthly`) | Reads all `pricingPlan` docs |
| `pricingCalculator` | `heading`, `text` | Reads plans; logic in code |
| `comparisonTable` | `heading` | Reads all `pricingFeature` docs |
| `faq` | `heading`, `items` (array of {`question`, `answer` (`portableTextSimple`)}, 2–12) | Emits FAQPage JSON-LD |
| `stepList` | `heading`, `steps` (array of {`title`, `text`}, 2–6) | Numbered, `<ol>` |
| `richText` | `body` (`portableText`), `width` (`narrow` \| `wide`) | |
| `ctaBanner` | `heading`, `text`, `ctas` (max 2) | |

**Icon set** (Lucide names, imported individually – tree-shaken): `globe`, `link`, `folder`, `timeline`→`gantt-chart`, `shield`, `bell`, `message-square`, `check-circle`, `credit-card`, `zap`, `users`, `lock`, `clock`, `layers`. The schema stores the key; a typed map resolves it.

## Studio structure

```
Content
├─ Site settings            (singleton)
├─ Listing pages copy       (singleton)
├─ Pages
├─ Blog
│  ├─ Posts
│  ├─ Authors
│  └─ Categories
├─ Customer stories
├─ Integrations
│  ├─ Integrations (grouped by category view)
│  └─ Categories
├─ Changelog
├─ Pricing
│  ├─ Plans (ordered by `order`)
│  └─ Comparison features (grouped by `group`)
├─ Testimonials
└─ Redirects
```

Plugins: `structureTool`, `presentationTool` (preview URL `/`, `previewMode.enable: '/api/draft-mode/enable'`, location resolvers for every routable type), `visionTool` (dev only), `media` not needed.

**Presentation locations** – `resolve.locations` maps each routable document to its URLs, so editors see "Used on: /blog, /blog/category/approvals" in the Studio (shows that cache tags and locations are understood).

## Seed

`scripts/seed.ts` (run with `tsx`) creates all documents from [seed-content.md](seed-content.md) using `@sanity/client` with a write token, uploads images from `/brand`, and is idempotent (deterministic `_id`s like `integration-slack` – dashes, because IDs with a dot are private in Sanity – and `createOrReplace`). Copy lives in `scripts/seed/content/` (long posts as Markdown in `content/posts/`), converted to Portable Text by a small Markdown-subset parser. `pnpm seed --dry-run` builds everything without writing. Integration logos come from the `simple-icons` package; brands it no longer ships (Slack, Microsoft Teams, Adobe Creative Cloud, Canva, Monday.com, Harvest, Pipedrive, Salesforce) get a single-colour monogram in the same style. The seed is how the reviewer reproduces the site: `pnpm seed` after setting env vars.
