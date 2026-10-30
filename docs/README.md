# Ferrybox – project docs

Ferrybox is a **fictional** B2B SaaS company. This repository is its marketing site, built as a portfolio piece to demonstrate production-grade Next.js App Router + Sanity work: a block-based page builder, draft preview with visual editing, tag-based cache revalidation, strict TypeScript, full SEO and a hard performance budget.

The specs below are the single source of truth for the build. A dev session should be able to build the MVP from them without further questions. If something is ambiguous, the order of precedence is: this README > the specific spec > the build plan.

| # | Doc | What it answers |
|---|---|---|
| 01 | [Product and brand brief](01-brief.md) | What Ferrybox is, who it's for, voice, palette, type, logo usage |
| 02 | [Sitemap and rendering](02-sitemap-and-rendering.md) | Every route, how it renders (static / on-demand / dynamic) and why |
| 03 | [Pages and content](03-pages-and-content.md) | Page-by-page blocks and the actual copy |
| 04 | [Sanity content model](04-content-model.md) | Document types, page-builder blocks, fields, validation, Studio structure |
| 05 | [Interactive features](05-interactive-features.md) | Pricing toggle and calculator, integrations filter, TOC, etc. with acceptance criteria |
| 06 | [Forms and integrations](06-forms-and-integrations.md) | Book-a-demo flow, Resend, Turnstile, webhooks, draft mode |
| 07 | [SEO](07-seo.md) | Metadata, OG images, structured data, sitemap, redirects, indexing |
| 08 | [Performance budget](08-performance-budget.md) | Targets, JS budget, images, fonts, third parties, how it's measured |
| 09 | [Tech stack and repo](09-tech-stack-and-repo.md) | Libraries, versions, folder structure, conventions, env vars |
| 10 | [Build plan](10-build-plan.md) | 3-day MVP schedule, phase 2, Loom script, definition of done |
| – | [Seed content](seed-content.md) | Integrations, customers, plans, changelog, blog posts, authors |

## Fixed decisions

- **Fictional brand**, realistic copy, no Lorem Ipsum anywhere (including seed data and alt text).
- **English only.** No i18n.
- **Stack:** Next.js (App Router, latest stable) + TypeScript strict + Sanity (embedded Studio at `/studio`) + Tailwind CSS.
- **Hosting:** Vercel Hobby, on a subdomain of the author's domain (`NEXT_PUBLIC_SITE_URL`).
- **Budget is zero:** only free tiers – Vercel Hobby, Sanity Free, Resend Free, Cloudflare Turnstile.
- **Honesty:** every page footer states that Ferrybox is a fictional company and links to the author.
- **Out of scope for MVP** (see phase 2 in the build plan): careers + mock ATS, blog author pages, blog search, newsletter, Lighthouse CI.
