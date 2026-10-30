# 08 – Performance budget

Instead of a before/after story, this project commits to a budget up front and proves it on every template.

## Targets

Measured with PageSpeed Insights (mobile and desktop) on the production URL, plus Vercel Speed Insights for real-user data once there's traffic.

| Metric | Target (every MVP template, mobile) | Hard fail |
|---|---|---|
| PSI Performance score | **≥ 95** (desktop 100) | < 90 |
| LCP (lab, mobile) | **< 1.5 s** | > 2.0 s |
| CLS | **0** (≤ 0.01 allowed) | > 0.05 |
| TBT (lab) | < 50 ms | > 150 ms |
| INP (field, when available) | < 100 ms | > 200 ms |
| PSI Accessibility, Best Practices, SEO | 100 | < 95 |

Templates to measure: home, pricing, integrations index, integration detail, customers index, customer story, blog index, blog post, changelog, book a demo, about.

## JavaScript budget (gzipped, first load)

| Scope | Budget |
|---|---|
| Shared framework + layout (React, Next runtime, header island, theme) | ≤ 120 KB (the bare Next.js + React baseline is ~100 KB, so the layout itself gets ~20 KB) |
| Content pages (home, product, story, post, changelog) – route-specific | ≤ 10 KB |
| Pricing – route-specific (toggle + calculator + table switcher) | ≤ 25 KB |
| Integrations index – route-specific (filter) | ≤ 8 KB |
| Book a demo – route-specific (form + zod) | ≤ 40 KB, Turnstile excluded (loads at step 3) |
| Third-party scripts on initial load | Vercel Analytics + Speed Insights only (≈ 2 KB, deferred) |

How we stay there:
- Server Components by default. `'use client'` only on the leaf islands listed in 05. A lint rule (`no-restricted-imports`) blocks importing `sanity`, `@sanity/*` (except `next-sanity` server utils) and `zod` into client files outside the form feature.
- No UI kitchen-sink library. Radix primitives only where accessibility is hard (Dialog, Tooltip). Lucide icons imported per icon.
- No animation library – CSS only.
- Portable Text is rendered on the server; no client-side markdown or syntax highlighting (code blocks highlighted at render time with `sugar-high`, ~1 KB, server only).
- `@next/bundle-analyzer` run before every release; numbers recorded in the README.
- Studio code is isolated to `/studio` and never shipped to site routes (verified with the analyzer).

## Images

- **Loader:** a custom `next/image` loader that uses the **Sanity image CDN** (`?w=&q=&auto=format&fit=max`) – AVIF/WebP, resized at the edge, and it does not use Vercel's Hobby image-optimization quota.
- Static brand images (`/brand`) go through the default Next loader at build (few files).
- LCP image (post cover, story cover) gets `priority` (preload + `fetchpriority="high"`); everything else is lazy.
- Sanity LQIP (`metadata.lqip`) as `blurDataURL` placeholder for covers.
- Home hero LCP is **text** (h1), and the product mock is HTML/CSS – no image on the critical path.
- Customer and integration logos: inline SVG (sprite or component) when ≤ 3 KB, otherwise `<img>` with explicit size.
- `sizes` on every responsive image; max rendered width 1600px.

## Fonts

- `next/font/google` for Bricolage Grotesque (variable, `latin` subset only, `display: 'swap'`, `adjustFontFallback` on) and the `geist` package for Geist Sans/Mono – self-hosted, no request to Google at runtime.
- Preload only the display font and Geist Sans regular. Geist Mono not preloaded.
- Fallback metrics adjusted (automatic with `next/font`) → no layout shift on swap.

## CSS

- Tailwind v4, compiled at build; one CSS file per route, critical CSS inlined by Next where applicable.
- Target ≤ 30 KB gzipped CSS per page.

## Caching and delivery

- Every public page is prerendered and served from Vercel's CDN (see 02). TTFB from CDN should be < 100 ms in the EU/US.
- `Cache-Control` for static assets is immutable (Next default).
- Sanity CDN (`useCdn: true`) for published reads at build and on revalidation; API (no CDN) only in draft mode.

## Third parties

| Script | When | Why acceptable |
|---|---|---|
| Vercel Analytics, Speed Insights | after load, deferred | ~2 KB, cookieless |
| Cloudflare Turnstile | only on `/book-a-demo`, step 3 | needed for spam protection, off critical path |
| Anything else | – | not allowed in MVP |

## Measuring

- Manual: `psi <url> both` for each template before launch; results table in the README (date, score, LCP, CLS, TBT).
- Local A/B (e.g. checking the cost of a script): `npx lighthouse` with `--blocked-url-patterns`.
- Phase 2: **Lighthouse CI** in GitHub Actions against the Vercel preview URL of each PR, with budgets from this doc as assertions (`lighthouserc.json`).
- Field data: Vercel Speed Insights dashboard (screenshot in README after a week of traffic).

## Acceptance

- [ ] Every template in the list meets the targets on PSI mobile, three runs, median
- [ ] Bundle analyzer output within the JS budget, recorded in README
- [ ] No layout shift from fonts, images, announcement bar or theme
- [ ] Turnstile request absent from the network log until step 3 of the demo form
