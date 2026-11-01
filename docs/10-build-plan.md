# 10 – Build plan

Three working days for the MVP, one feature per PR where it's meaningful. Each day ends with a deploy to production so there's always a working site. Phase 2 is a backlog, not a commitment.

## Before day 1 (30 min, the author)

- [ ] Create the Sanity project (Free), dataset `production`; tokens: Viewer (read), Editor (seed only)
- [ ] Create the GitHub repo `ferrybox` (private; can be made public later) and the Vercel project linked to it; set the subdomain
- [ ] Resend: add and verify the sending subdomain; API key
- [ ] Cloudflare Turnstile: widget for the subdomain + localhost; keys
- [ ] Generate the remaining images from [`brand/images/PROMPTS.md`](../brand/images/PROMPTS.md) (or let the build use placeholders from the brand palette until they exist – never Lorem Ipsum or grey boxes in production)

## Day 1 – Foundation, CMS and the page builder

| # | Task | Done when |
|---|---|---|
| 1 | Scaffold Next.js (TS strict flags from 09), pnpm, ESLint/Prettier, Vitest, `env.ts`, CI workflow | `pnpm typecheck lint test build` green in CI |
| 2 | Tailwind v4 + tokens (palette, type scale, spacing, radii) + fonts + `ThemeProvider` + contrast test | Light/dark tokens switch with no flash |
| 3 | Layout: Container, Section, Button, Badge, Card; Header (desktop + mobile sheet), Footer with disclaimer, skip link | Keyboard and mobile nav ACs from 05 pass |
| 4 | Sanity: config, all schemas from 04, Studio structure, embedded `/studio`, TypeGen script | Studio runs locally, every type creatable, validation messages show |
| 5 | Seed script + seed content from `seed-content.md` | `pnpm seed` fills the dataset idempotently |
| 6 | `fetch.ts` with cached functions + tags; `BlockRenderer`; blocks: hero, logoCloud, featureSplit, featureGrid, stats, testimonial, ctaBanner, richText, faq, stepList | Home, Product, About, Security, Legal render from Sanity |
| 7 | HTML product mocks: portal, review, approvals, invoice | Hero looks like a real product, themes correctly |
| 8 | Deploy to Vercel production | Live URL, PSI check on home |

## Day 2 – Collections and interactive features

| # | Task | Done when |
|---|---|---|
| 9 | Pricing: `calculate.ts` + tests first, then `pricingTable` with billing toggle, `pricingCalculator`, `comparisonTable` (+ mobile switcher) | All pricing ACs in 05 |
| 10 | Integrations index with URL filter/search, detail pages, `integrationsShowcase` block | Integrations ACs in 05 |
| 11 | Customer stories index + detail, `customerStoriesGrid` block | |
| 12 | Blog: index, category pages, path pagination, post template with Portable Text serializers, TOC + active section, related posts | Blog ACs in 05 |
| 13 | Changelog page, permalinks, RSS route | RSS validates |
| 14 | 404, `error.tsx`, loading states where needed | |
| 15 | Deploy | |

## Day 3 – Editor experience, form, SEO, performance

| # | Task | Done when |
|---|---|---|
| 16 | Draft mode routes, `VisualEditing`, Presentation tool with locations resolver, preview banner | Click-to-edit works on every template |
| 17 | `/api/revalidate` + `tagsForDocument` (tested) + Sanity webhook; deploy hook for redirects | Publishing a change updates production in < 1 min, verified in Vercel logs |
| 18 | Book a demo: schema + tests, multi-step UI, Server Action, Turnstile, Resend templates | Form ACs in 06; real email received |
| 19 | SEO: `buildMetadata`, OG images per template, JSON-LD, sitemap, robots, redirects from Sanity, noindex on previews | SEO launch checklist in 07 |
| 20 | Performance pass: image loader, font preloads, PSI on the main templates; fix anything that's clearly slow | Core Web Vitals good, PSI numbers in README |
| 21 | Playwright smoke tests: home renders, pricing calculator math, 404 status (integrations filter and demo form cut: the site is frozen after launch, unit tests cover their logic) | Green locally and in CI |
| 22 | README for reviewers + record the Loom | See below |

**Cut order if a day overruns** (cut from the top, never cut draft mode, revalidation, the form or performance): announcement bar → comparison table mobile switcher (keep scroll) → changelog permalinks (anchors instead) → Security page → category pagination (category pages show all) → Playwright (keep unit tests).

## README for reviewers (repo root)

1. One-paragraph pitch + live URL + Loom link + "Ferrybox is fictional" note.
2. Screenshot strip (home, pricing, Studio with Presentation tool).
3. **Architecture at a glance:** a diagram (Mermaid) of Sanity → webhook → `revalidateTag` → CDN; draft mode path.
4. **Rendering strategy table** (short version of 02).
5. **Performance:** PSI table for the main templates, link to 08.
6. **What to look at in the code** – 6–8 links to the most interesting files (`fetch.ts`, `revalidation.ts`, `calculate.ts`, `BlockRenderer.tsx`, the Server Action, `IntegrationsFilter`, `sanity.config.ts`).
7. Running locally: env vars, `pnpm i`, `pnpm seed`, `pnpm dev`.
8. Link to `docs/`.

## Loom script (4–5 minutes)

1. **0:00** Live site on a phone-sized window: scroll home, open pricing, change seats and billing (URL updates), filter integrations, open a post with the TOC.
2. **1:00** PSI result for the home page and a blog post (pre-run, show the report).
3. **1:30** Studio → Presentation tool: open the pricing page, click the hero heading on the preview, edit it, watch it update; change a plan price, watch the table and calculator update in the draft.
4. **2:30** Add a new block (FAQ item) by dragging in the page builder; show validation (description too long warning, missing alt error).
5. **3:00** Publish → switch to the production tab → refresh: updated. Show the Vercel log line `{ event: 'revalidate', tags: ['page:pricing'] }`.
6. **3:45** Code tour: `fetch.ts` (cache tags), `revalidation.ts`, the Server Action. Close with the repo README.

## Definition of done (MVP)

- [ ] Every route in 02 (MVP section) is live and renders seed content – no placeholders, no Lorem Ipsum
- [ ] All acceptance criteria in 05 and 06 pass
- [ ] SEO launch checklist in 07 complete
- [ ] Core Web Vitals good on the main templates, PSI numbers in README
- [ ] CI green; commit history shows the build in small, meaningful commits
- [ ] README and Loom done

## Phase 2 backlog (in rough priority order)

1. **Careers** with mock ATS (time-based cache), job pages, application form with CV upload via Resend attachment
2. **Lighthouse CI** on PR previews
3. Blog **author pages** and **blog RSS**
4. **Blog search** (client-side index or GROQ text search)
5. Upstash rate limiting on the demo form
6. Newsletter signup (Resend Audiences) in the footer
7. Team grid on About (needs portraits)
8. Changelog pagination and type filter
9. View Transitions between pages
10. Playwright visual regression for key blocks
