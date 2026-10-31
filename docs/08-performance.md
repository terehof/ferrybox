# 08 – Performance

No hard budgets. The site should feel fast and pass Core Web Vitals; the practices below get there by default. If a real problem shows up in measurements, fix it then.

## Goals

- Core Web Vitals in the "good" range on mobile: LCP < 2.5 s, CLS < 0.1, INP < 200 ms.
- No layout shift from fonts, images, the announcement bar or the theme switch.
- Checked with PageSpeed Insights (`psi <url> both`) on the main templates before launch; results go in the README.

## Practices

**JavaScript**
- Server Components by default; `'use client'` only on the small islands listed in 05.
- No UI kitchen-sink library and no animation library. Radix primitives only where accessibility is hard. Lucide icons imported per icon.
- Portable Text renders on the server; code blocks are highlighted at render time (`sugar-high`, server only).
- Studio code stays on `/studio` and never reaches site routes.

**Images**
- A custom `next/image` loader on the **Sanity image CDN** (`?w=&q=&auto=format&fit=max`) – AVIF/WebP at the edge, and it doesn't use Vercel's Hobby image-optimization quota.
- Static brand images (`/brand`) go through the default Next loader.
- The LCP image (post cover, story cover) gets `priority`; everything else is lazy. Sanity LQIP as the blur placeholder for covers.
- The home hero LCP is text, and the product mock is HTML/CSS – no image on the critical path.
- `sizes` on every responsive image; max rendered width 1600px. Explicit dimensions everywhere.

**Fonts**
- `next/font/google` for Bricolage Grotesque (variable, `latin`, `display: 'swap'`) and the `geist` package for Geist Sans/Mono – self-hosted, no request to Google at runtime.
- Preload the display font and Geist Sans; Geist Mono isn't preloaded.

**Caching and delivery**
- Every public page is prerendered and served from Vercel's CDN (see 02).
- Published reads use the live API (`useCdn: false`): pages are cached by Next, so Sanity is queried only at build and on revalidation, and the API CDN could hand a just-revalidated page the previous version. Images still come from the Sanity image CDN.

## Third parties

| Script | When |
|---|---|
| Vercel Analytics, Speed Insights | after load, deferred |
| Cloudflare Turnstile | only on `/book-a-demo`, from step 3 |
| Anything else | not in MVP |
