# 05 – Interactive features and acceptance criteria

Principle: **static HTML first, small client islands on top.** Each feature below states where the JS boundary is. A feature is done when every acceptance criterion (AC) passes on mobile (375px) and desktop, in light and dark mode, with keyboard only, and with JS disabled where noted.

---

## 1. Pricing: billing toggle

**Boundary:** `PricingTable` is a Server Component that renders both prices into the HTML. A tiny client component `BillingToggle` switches a `data-billing` attribute on the table wrapper; CSS shows the matching price. No price data in JS.

- AC1 Annual is selected by default (from the block's `defaultBilling`); the toggle is a radio group (`role="radiogroup"`, two `role="radio"` options) operable with arrow keys.
- AC2 Switching shows per-seat monthly-equivalent prices and the caption "billed annually" / "billed monthly"; the "Save 20%" badge is visible next to the Annual option.
- AC3 The choice is reflected in the URL as `?billing=monthly` (annual = no param) via `history.replaceState`, and restored on load – shared links show the same view. Restoring happens before paint (no visible flip): the inline script sets `data-billing` from `location.search`.
- AC4 Without JS, annual prices show and the toggle is hidden.
- AC5 Free shows "$0"; Enterprise shows "Custom" and the CTA "Talk to sales".
- AC6 The calculator (below) follows the same billing state.

## 2. Pricing: seat calculator

**Boundary:** client island `PricingCalculator`; plans are passed as serialisable props from the server. The pricing math is a **pure function** in `src/features/pricing/calculate.ts` with unit tests – the UI only renders its output.

```ts
type Billing = 'monthly' | 'annual'
type Input = { seats: number; billing: Billing; plan: 'studio' | 'agency'; extraStorageTb: number }
type Output = {
  perSeatEffective: number   // blended per-seat price after volume discount
  monthlyTotal: number       // what you pay per month (annual: monthly equivalent)
  annualTotal: number        // 12 × monthly equivalent
  savingsVsMonthly: number   // per year, 0 when billing is monthly
  lines: { label: string; amount: number }[]  // explanation rows
  recommendation: 'free' | 'studio' | 'agency' | 'enterprise'
  enforcedMinimum: boolean   // seats were raised to plan minimum
  billedSeats: number        // seats actually billed, after the minimum
}
// All amounts are integer cents; the input also takes `needsSso?: boolean`.
```

**Rules** (prices from Sanity, rules in code):
- Volume bands apply to the per-seat price: seats 1–25 full price, 26–100 −10%, 101–150 −15%. Bands are marginal (like tax brackets).
- Plan minimums: Studio 3 seats, Agency 10 seats. Below the minimum, you pay for the minimum and the UI says so.
- Above 150 seats → `recommendation: 'enterprise'`, totals hidden, "Talk to sales" shown.
- Extra storage: $10 per TB per month (0–20 TB slider), not discounted.
- Recommendation: needs SSO toggle on → agency (Free has no SSO, so this wins over the next rule); ≤ 2 seats → free; otherwise the cheaper plan that meets the minimum.
- Money is calculated in integer cents and formatted with `Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })`.

**UI:** seats slider (1–200) linked to a number input; plan segmented control (Studio / Agency); "Need SSO?" switch; storage slider; billing follows the toggle. Output card: big monthly total, per-seat effective price, annual total, savings line, collapsible "How we got this number" with `lines`.

- AC1 Unit tests cover: band edges (25, 26, 100, 101, 150, 151), minimums, monthly vs annual, storage, rounding – all in cents.
- AC2 Dragging the slider updates totals within the same frame; the totals region is `aria-live="polite"` and announces only after 500ms of no change.
- AC3 Typing "0", "-5", "abc" or "1000" in the seat input clamps to 1–200 on blur; never shows NaN.
- AC4 Inputs are labelled, reachable by Tab, sliders operable with arrow keys and Page Up/Down.
- AC5 State is mirrored to the URL (`?seats=40&plan=agency`) with `replaceState`, debounced; loading such a URL restores it.
- AC6 No slider library – native `<input type="range">` styled with CSS.

## 3. Pricing: comparison table

**Boundary:** none – Server Component.

- AC1 Rows grouped by `group` with group header rows; columns are plans; sticky first column and sticky header on desktop.
- AC2 Mobile (< 768px): a plan switcher (2 plans side by side, chosen via two `<select>`s, default Studio vs Agency) instead of a horizontally scrolling 5-column table. Implemented as a tiny client island; without JS, the full table scrolls horizontally inside its container (page never scrolls horizontally).
- AC3 Proper table semantics: `<table>`, `<caption>` (visually hidden), `<th scope="col">`, `<th scope="row">`; icons have accessible names.
- AC4 Tooltips (`tooltip` field) open on hover and focus, close on Escape; content is also available to screen readers via `aria-describedby`.

## 4. Integrations directory: filter and search in the URL

**Boundary:** the page server-renders **all** integration cards. A client island `IntegrationsFilter` reads `?category=` and `?q=` (via `nuqs` or `useSearchParams` inside `<Suspense>`) and hides non-matching cards by toggling `hidden` on them (cards carry `data-category` and `data-search` with a normalised name + description + category). No refetch, no re-render of cards.

- AC1 Clicking a category chip updates the URL (`/integrations?category=billing`) with `replaceState` semantics for search typing and `pushState` for chip clicks – Back returns to the previous category.
- AC2 Search matches name, description and category, case- and diacritic-insensitive, debounced 150ms; combined with the category filter (AND).
- AC3 Loading `/integrations?category=design&q=fig` directly shows the filtered result on first paint without flashing the full list. (The island's Suspense fallback is the full list; to avoid a flash, an inline script applies the filter from `location.search` before paint – same pattern as the billing toggle.)
- AC4 Result count updates and is announced (`aria-live="polite"`): "3 integrations in Design".
- AC5 Empty state with the searched term, and a "Clear filters" button that resets URL and focus to the search input.
- AC6 Chips are real links (`<a href="?category=design">`) so they can be opened in a new tab and the inline script filters on load. Without JS at all, the page is static, so every card shows – the full list is visible and usable, which is acceptable.
- AC7 Filtered URLs have `<link rel="canonical" href="/integrations">` (static page – canonical is the same for all).
- AC8 Escape in the search input clears it.

## 5. Blog: table of contents

**Boundary:** TOC is generated on the server from h2/h3 blocks of the Portable Text (`slugify(text)` ids, de-duplicated with `-2`, `-3`). Active-section highlighting is a client island using one `IntersectionObserver`.

- AC1 Every h2/h3 in the body has an id and a hover-visible "#" anchor link (copy link on click, with a "Link copied" toast announced politely).
- AC2 TOC links scroll smoothly (`scroll-behavior: smooth`, disabled under reduced motion) and land below the sticky header (`scroll-margin-top`).
- AC3 The current section is highlighted with `aria-current="true"`.
- AC4 Posts with fewer than 3 headings show no TOC.
- AC5 Without JS, the TOC works as plain anchor links.

## 6. Blog: pagination and categories

- AC1 9 posts per page; `/blog/page/2`… exist for every page; `/blog/page/1` 308-redirects to `/blog`; out-of-range pages 404.
- AC2 Pagination is `<nav aria-label="Pagination">`, current page `aria-current="page"`; Previous/Next have `rel="prev"`/`rel="next"`.
- AC3 Category pages have their own title/description (from `category.description`) and paginate the same way.

## 7. Dark mode

**Boundary:** `next-themes` (class strategy, `system` default) + a 3-way toggle (Light / Dark / System) in header and footer.

- AC1 No flash of wrong theme on load, including on a hard refresh in dark system mode.
- AC2 All colours come from semantic tokens; every text/background pair passes AA in both themes (checked by a test that computes contrast from the token file).
- AC3 Images: logos swap to the light/dark variant via `<picture>`/CSS, not JS. Product mocks are HTML so they theme automatically.
- AC4 `color-scheme` is set so form controls and scrollbars match.
- AC5 `<meta name="theme-color">` for both schemes.

## 8. Motion

- AC1 Section reveal: CSS-only, `animation-timeline: view()` with `@supports`; browsers without support show content immediately. No JS animation library.
- AC2 Hero product mock: a subtle looping state change (a comment pin appears, the "Approved" badge ticks) built with CSS keyframes, paused when off-screen (`animation-play-state` via `content-visibility` or IntersectionObserver in the same tiny island as nothing else – prefer CSS).
- AC3 Page transitions: View Transitions for same-document navigations only if supported by the stack without extra JS; otherwise none.
- AC4 `prefers-reduced-motion: reduce` disables all of the above.
- AC5 Animations never affect layout (transform and opacity only) – CLS stays 0.

## 9. Mobile navigation

- AC1 Radix Dialog sheet: focus trapped, Escape closes, focus returns to the menu button, body scroll locked.
- AC2 Closes on route change.
- AC3 The menu button has `aria-expanded` and `aria-controls`.

## 10. Draft mode and visual editing (editor-facing)

See [06-forms-and-integrations.md](06-forms-and-integrations.md#draft-mode-and-visual-editing) for the flow.

- AC1 In the Studio's Presentation tool, opening any routable document shows the page with live draft content; clicking text on the page focuses the matching field in the Studio (stega overlays).
- AC2 Editing a field updates the preview without a full reload.
- AC3 A visitor-facing page never contains stega characters (test: fetch the production HTML and assert no zero-width-joiner sequences).
- AC4 "Preview mode – Exit" banner visible in draft mode outside the Studio iframe.

## 11. Changelog RSS

- AC1 `/changelog/rss.xml` returns valid RSS 2.0 (`application/rss+xml; charset=utf-8`), validated by the W3C feed validator.
- AC2 Items: title, link (absolute permalink), guid (permalink, `isPermaLink="true"`), pubDate (RFC 822), description (`summary`), categories (types).
- AC3 `<link rel="alternate" type="application/rss+xml">` in the head of `/changelog`.
- AC4 The feed updates within a minute of publishing an entry in Sanity.
