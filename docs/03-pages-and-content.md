# 03 – Pages, blocks and copy

This is the copy to seed into Sanity. Block names refer to the page-builder blocks in [04-content-model.md](04-content-model.md#page-builder-blocks). Copy is final unless marked *(draft)*. Data-driven lists (plans, integrations, stories, posts, changelog) are in [seed-content.md](seed-content.md).

## Global elements

### Announcement bar (siteSettings, optional, dismissible)
> **New:** Video review with frame-accurate comments. **See what changed →** (links to the changelog entry `video-review`)

Dismissal is stored in `localStorage` keyed by the announcement's `_rev`, so a new announcement shows again. Rendered server-side hidden-by-default-if-dismissed via a tiny inline script to avoid layout shift. *If that proves fiddly, render it non-dismissible – CLS must stay 0.*

### Header
- Logo (inline SVG) → `/`
- Nav: **Product** (`/product`), **Integrations**, **Customers**, **Pricing**, **Changelog**, **Blog**
- Right: theme toggle (icon button), **Log in** (ghost link → `#` with tooltip "Demo site – there's no app behind this"), **Book a demo** (primary button)
- Mobile (< 1024px): logo, Book a demo (compact), menu button → full-height sheet (Radix Dialog) with the same links.
- Sticky, 64px, becomes opaque with a bottom border after 8px scroll (CSS `animation-timeline: scroll()` with a fallback of always-opaque – no scroll listener JS).

### Footer
Four link columns + bottom bar.
- **Product:** Overview, Pricing, Integrations, Changelog, Security
- **Customers:** Customer stories, Book a demo
- **Company:** About, Blog, Careers *(phase 2 – hide link until then)*
- **Legal:** Privacy, Terms
- Bottom bar: © 2026 Ferrybox · theme toggle · "**Ferrybox is a fictional company.** This site is a portfolio project by Sergey Terehov – [see how it's built](GitHub repo URL)."

### 404
- h1: **This page missed the boat.**
- Text: "The link might be old, or the page moved. Here's where people usually head next:"
- Links: Home, Pricing, Customer stories, Blog.

---

## Home `/`

| # | Block | Content |
|---|---|---|
| 1 | `hero` (variant `split`, media `productMock: portal`) | **Eyebrow:** Client portal for agencies<br>**H1:** Get work across.<br>**Sub:** Ferrybox gives every client a branded portal to review work, approve deliverables and pay invoices – so your projects stop living in email threads.<br>**CTA 1:** Book a demo → `/book-a-demo` · **CTA 2:** See pricing → `/pricing`<br>**Note under CTAs:** Free for up to 2 seats. Clients are always free. |
| 2 | `logoCloud` | **Heading:** Trusted by 1,400+ agencies that would rather be doing the work<br>Logos: all 6 customer stories |
| 3 | `featureSplit` ×3 (alternating) | See below |
| 4 | `stats` | **Heading:** What changes in the first 90 days<br>• **4.1 days** – average approval cycle, down from 9.2<br>• **11 days** – faster invoice payment<br>• **62%** – fewer "quick status calls"<br>• **0** – passwords your clients have to remember<br>**Footnote:** Median across 312 agencies that joined in 2025, measured 90 days after onboarding. |
| 5 | `testimonial` | Ref: Northfold quote (see seed) |
| 6 | `featureGrid` (3 cols) | **Heading:** Everything the client side of a project needs<br>See grid below |
| 7 | `integrationsShowcase` | **Heading:** Works with the tools you already pay for<br>**Text:** Pull files from Figma and Drive, push approvals to Slack and Asana, sync invoices to QuickBooks and Xero.<br>**Link:** Browse all integrations → `/integrations`<br>Shows 12 featured integrations (`featured: true`) as a logo grid |
| 8 | `customerStoriesGrid` | **Heading:** Agencies that stopped chasing approvals<br>3 featured stories (cards with stat) |
| 9 | `ctaBanner` (dark) | **Heading:** Your next project could be the calm one.<br>**Text:** Set up your first client portal in an afternoon. We'll help you move the projects you're running today.<br>**CTA 1:** Book a demo · **CTA 2:** Start free (→ `/pricing#free`) |

**Feature splits (block 3):**
1. **Review** – Eyebrow: Review · **H2:** Feedback on the work, not about the work · **Text:** Clients pin comments right on the design, the PDF, the video frame or the live staging URL. Every comment is tied to a version, so "the logo on the left one" stops being a sentence anyone has to decode. · Bullets: Comments on images, PDFs, video and live URLs · Version stacks with side-by-side compare · Resolve, reply and mention without leaving the portal · Media: `productMock: review`
2. **Approve** – Eyebrow: Approve · **H2:** A clear yes, with a paper trail · **Text:** One button, one decision, recorded with a name and a timestamp. Ferrybox nudges clients who go quiet and gives you an approval certificate to attach to the next invoice. · Bullets: One-click approvals with optional sign-off note · Automatic reminders after 2, 4 and 7 days · Exportable approval history for every deliverable · Media: `productMock: approvals`
3. **Get paid** – Eyebrow: Get paid · **H2:** Invoices next to the work they pay for · **Text:** Send Stripe invoices from the same portal where the client just approved the work. They pay by card or bank transfer; you see it in QuickBooks or Xero the same minute. · Bullets: Stripe invoices, card and bank payments · Two-way sync with QuickBooks and Xero · Payment reminders that don't sound like a debt collector · Media: `productMock: invoice`

**Feature grid (block 6):** (icon name from the icon set in 04)
- `globe` **Your domain, your brand** – Portals live at clients.youragency.com with your logo, colors and email sender.
- `link` **Magic-link access** – Clients click a link and they're in. No accounts, no passwords, no "I can't log in" emails.
- `folder` **Asset library** – Final files stay in one place for as long as the client needs them. No expiring transfer links.
- `timeline` **Project timeline** – Milestones, what's waiting on whom, and what's next – visible to the client without a status call.
- `shield` **Permissions that make sense** – Decide who sees drafts, who approves and who only sees finals.
- `bell` **Notifications people read** – A daily digest instead of 40 separate emails. Clients choose their channel.

---

## Product `/product` (page builder)

| # | Block | Content |
|---|---|---|
| 1 | `hero` (centered, media `productMock: portal`) | **Eyebrow:** Product · **H1:** One portal for the client side of every project · **Sub:** Share, review, approve, deliver and get paid – in a space that carries your brand, not ours. · CTA: Book a demo |
| 2 | `stepList` | **Heading:** How a project moves through Ferrybox · 1 **Share** – Create a portal for the project and invite the client with a link. · 2 **Review** – Upload a version; the client comments right on it. · 3 **Approve** – The client approves with one click; you get a timestamped record. · 4 **Deliver** – Approved files move to the asset library automatically. · 5 **Get paid** – Send the invoice from the same place. |
| 3 | `featureSplit` ×5 | One per pillar (Share, Review, Approve, Deliver, Get paid) – reuse home copy for Review/Approve/Get paid; Share: **H2** A portal that looks like you made it · **Text** Custom domain, your logo, your colors, emails from your address. Clients see your agency, not another SaaS login. Deliver: **H2** Final files, finally in one place · **Text** Approved versions land in the asset library with their approval record attached. Sync folders from Drive, Dropbox or Figma, or upload straight from your desktop. |
| 4 | `featureGrid` (4 cols, compact) | **Heading:** And the details that save the afternoon · Bulk upload with drag-and-drop · Watermarked previews · Due dates on deliverables · Client-side to-do lists · Internal-only comments · Templates for recurring projects · Read receipts on versions · Audit log (Agency plan) |
| 5 | `integrationsShowcase` | Same as home |
| 6 | `faq` | 4 product FAQs (see below) |
| 7 | `ctaBanner` | Same as home |

**Product FAQ:**
- *Do my clients need to install anything?* No. Clients open a link in their browser. On their phone it works the same way.
- *Can clients see each other's projects?* Never. Each client sees only the portals they're invited to, and you control who sees drafts.
- *What file types can clients comment on?* Images, PDFs, videos (frame-accurate) and live URLs. Other files can be shared and approved, without inline comments.
- *Can we use Ferrybox for internal approvals too?* Yes – invite colleagues as reviewers. They don't take a paid seat unless they need to upload work.

---

## Pricing `/pricing` (page builder)

| # | Block | Content |
|---|---|---|
| 1 | `hero` (centered, no media, compact) | **H1:** Pay for your team. Never for your clients. · **Sub:** Every plan includes unlimited clients and unlimited portals. Start free, upgrade when your team grows. |
| 2 | `pricingTable` | Plans from `pricingPlan` docs; monthly/annual toggle (annual default, badge "Save 20%"). See 05. |
| 3 | `pricingCalculator` | **Heading:** Work out your number · **Text:** Prices drop automatically above 25 seats. |
| 4 | `comparisonTable` | **Heading:** Compare plans in detail · Data from `pricingFeature` docs |
| 5 | `logoCloud` (compact) | No heading |
| 6 | `faq` | Pricing FAQ below |
| 7 | `ctaBanner` | **Heading:** Over 150 seats, or need SAML and data residency? · **Text:** Enterprise plans include a security review, a named success manager and a 99.95% uptime SLA. · **CTA:** Talk to sales → `/book-a-demo?plan=enterprise` |

**Pricing FAQ:**
- *Who counts as a seat?* Anyone on your team who uploads work or manages portals. Clients, client reviewers and internal reviewers who only comment are free.
- *How do volume discounts work?* Seats 26–100 are 10% cheaper and seats 101–150 are 15% cheaper. The discount applies only to the seats in each band, and the calculator shows the exact number.
- *Can I switch between monthly and annual?* Yes, at any time. Switching to annual applies the discount from your next billing date.
- *What happens when the free plan's limits are reached?* Nothing gets deleted. You can keep viewing everything; you'll need to upgrade to create a fourth active portal.
- *Do you offer discounts for non-profits?* Yes – 30% off Studio and Agency for registered non-profits. Book a demo and mention it.
- *Is there a setup fee?* No. Agency and Enterprise include a guided onboarding session; Studio teams can book one for $490.

---

## Integrations `/integrations`

Template page, copy from `listingSettings.integrations`:
- **H1:** Integrations · **Sub:** Ferrybox connects to 28 tools agencies already use – so files, approvals and invoices go where your team works.
- Controls: search input ("Search integrations"), category chips (All + categories), result count ("28 integrations" / "3 integrations in Billing").
- Grid of cards: logo (mono), name, one-line description, badges "Beta" / "Agency plan".
- Empty state: "No integrations match "{q}". Try a different word, or [ask us about it](/book-a-demo)."
- Bottom `ctaBanner`: **Don't see your tool?** Connect anything with Zapier, Make or our REST API. → Book a demo.

## Integration detail `/integrations/[slug]`
- Breadcrumb: Integrations / {Category} / {Name}
- Header: color logo, name, short description, badges (category, availability, plan), CTA "Book a demo", secondary "Read the docs" (fake URL → disabled-looking link with tooltip "Demo site").
- Sidebar (desktop) / top meta (mobile): Category, Available on, Setup (Native / via Zapier / API), Built by (Ferrybox).
- Body: Portable Text overview, "What you can do" bullet list, "How to set it up" numbered steps.
- Related integrations (same category, max 3).

## Customers `/customers`
- **H1:** Customer stories · **Sub:** How agencies use Ferrybox to shorten approvals, deliver cleanly and get paid on time.
- Featured story (large card, `featured: true`, the most recent).
- Grid of the rest: cover, logo, headline stat, title, agency type + size.
- Filter: none in MVP (6 stories).

## Customer story `/customers/[slug]`
- Hero: logo, title (e.g. "How Northfold cut approval time from 9 days to 3"), cover image.
- Sidebar facts: Industry, Team size, Location, Plan, Using since, Integrations used (links).
- Stat row: 3 stats from the doc.
- Body: Portable Text with h2 sections **The challenge / What they changed / The results**, pull quote.
- Bottom: "More stories" (2 others) + `ctaBanner`.

## Blog `/blog`
- **H1:** The Ferrybox blog · **Sub:** Practical notes on running client work – approvals, pricing, handoffs and the occasional war story.
- Category chips (links to `/blog/category/[slug]`, current one highlighted).
- Featured post (latest `featured: true`) on page 1 only.
- Grid of posts: 9 per page. Card: cover, category, title, excerpt, author avatar + name, date, reading time.
- Pagination: Previous / numbered pages / Next, as links.

## Blog post `/blog/[slug]`
- Category label → category page; title; excerpt as standfirst; author (avatar, name, role); published date; reading time (computed from text).
- Cover image (priority, it is the LCP).
- Two-column on desktop: article (max 68ch) + sticky TOC ("On this page") from h2/h3. Mobile: collapsible TOC `<details>` above the article.
- Portable Text: h2, h3, paragraphs, lists, links, blockquote, `callout` (tip / warning), `image` with caption, `codeBlock`.
- End: author box, "Keep reading" (3 related posts – same category, then newest), small CTA card ("Running client approvals by email? See how Ferrybox handles it." → Book a demo).

## Changelog `/changelog`
- **H1:** Changelog · **Sub:** New features, improvements and fixes, shipped every two weeks. · RSS link button ("Subscribe via RSS").
- Entries newest first, grouped under month headings. Each entry: date (mono), type badges (New / Improved / Fixed), title (→ permalink), image (optional), Portable Text body.

## Changelog entry `/changelog/[slug]`
- Same entry layout, full width, with "← All updates" and previous/next entry links.

## Book a demo `/book-a-demo`
- Two columns on desktop: left – copy, right – the multi-step form (see 06). Mobile: copy collapses to heading + 3 bullets above the form.
- **H1:** See Ferrybox with your own projects · **Sub:** A 30-minute call with someone who has run agency projects. Bring a real project – we'll set up a portal for it while we talk.
- Bullets: ✓ A walkthrough built around your workflow · ✓ Pricing for your team size, including volume discounts · ✓ Migration help for projects you're running today
- Quote: short testimonial (Parcel & Pine).
- Demo notice under the form, small: "This is a portfolio demo – your message goes to the site's developer, not a sales team. Use a real address only if you want a reply."
- Success state (replaces form): **H2** Thanks, {firstName} – you're booked in. · "We'll email {email} within one business day with a few times that work. In the meantime, here's how [Northfold cut approvals from 9 days to 3](/customers/northfold)."

## About `/about` (page builder)
- `hero` (centered): **H1** We spent ten years chasing approvals. Then we built Ferrybox. · **Sub** Ferrybox started in 2022, when two people who'd run agency projects for a decade decided the client side of the work deserved better tools.
- `richText`: 3 short paragraphs on the origin story (*draft – write during build, 150–200 words, in voice*).
- `stats`: 2022 founded · 28 people · 9 countries · 1,400+ agencies.
- `featureGrid` "How we work": Remote-first · We ship every two weeks · We answer support ourselves · Clients are always free.
- `teamGrid` *(phase 2 – needs portraits)*; MVP shows the 4 authors only via `richText` mentions.
- `ctaBanner`.
- **Disclaimer section** (`richText`, muted): "About this site: Ferrybox is fictional. The company, customers, quotes and numbers are invented for a portfolio project by Sergey Terehov, a web developer. Integrations shown are not real partnerships. Source code: GitHub."

## Security `/security` (page builder)
- `hero` compact: **H1** Security at Ferrybox · **Sub** Your clients trust you with their unreleased work. Here's how we protect it.
- `featureGrid` (2 cols): Encryption in transit (TLS 1.3) and at rest (AES-256) · SSO with Google and Microsoft (Agency), SAML and SCIM (Enterprise) · EU or US data residency (Enterprise) · Audit log for every approval and download · Daily backups, 30-day retention · Responsible disclosure: security@ferrybox.example
- `faq`: 3 questions (pen testing cadence, sub-processors list, data deletion on cancellation).
- No compliance badges.

## Legal `/legal/privacy`, `/legal/terms` (page builder, `richText` only)
Short, honest text: this is a demo site; what the demo form collects (name, email, company, message) and that it's emailed to the developer via Resend, not stored in a database; Cloudflare Turnstile for spam protection; Vercel Analytics (cookieless). Terms: no service is offered. ~200 words each.
