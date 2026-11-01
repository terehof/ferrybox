# Ferrybox

Demo marketing site for a fictional SaaS: Next.js 16 App Router, Sanity, Tailwind v4.
Live at https://ferrybox.demo.sergeyterehov.com.

## Performance

PageSpeed Insights (lab data, Lighthouse via the PSI API), measured 2026-11-01 on production.
Practices and goals: [docs/08-performance.md](docs/08-performance.md).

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
