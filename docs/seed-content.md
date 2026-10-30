# Seed content

Everything `scripts/seed.ts` needs. Deterministic IDs in brackets – written here with a dot, stored with a dash (`plan-free`, `integration-slack`): Sanity treats IDs containing a dot as private, so a public dataset wouldn't serve them. Dates are relative to a launch in November 2026 – keep them in the past.

## Pricing plans

| | Free `[plan.free]` | Studio `[plan.studio]` | Agency `[plan.agency]` | Enterprise `[plan.enterprise]` |
|---|---|---|---|---|
| order | 1 | 2 | 3 | 4 |
| tagline | For freelancers and tiny teams trying it out | For studios that want every client in one place | For agencies that need control at scale | For large and regulated teams |
| priceMonthly (per seat) | 0 | 25 | 40 | – (custom) |
| priceAnnual (per seat / mo) | 0 | 20 | 32 | – |
| minSeats / maxSeats | 1 / 2 | 3 / – | 10 / – | – |
| badge | – | – | Most popular | – |
| CTA | Start free | Start free trial | Start free trial | Talk to sales → `/book-a-demo?plan=enterprise` |
| highlights | 2 team seats · 3 active client portals · Unlimited clients · Comments and approvals · 5 GB storage | Everything in Free · Unlimited portals · Custom domain and branding · Stripe invoices · Figma, Drive and Slack integrations · 1 TB storage | Everything in Studio · SSO with Google and Microsoft · Roles and permissions · Approval certificates and audit log · QuickBooks and Xero sync · 5 TB storage · Guided onboarding | Everything in Agency · SAML SSO and SCIM · EU or US data residency · 99.95% uptime SLA · Named success manager · Security review |

Studio/Agency trial CTAs link to `/book-a-demo?plan=…` (there is no app). Free CTA links to `/book-a-demo?plan=free`.

**Calculator rules** (in code, see 05): volume bands 1–25 full, 26–100 −10%, 101–150 −15%; >150 → Enterprise; extra storage $10/TB/month.

**Worked examples for unit tests:**
| Input | Expected monthly |
|---|---|
| Studio, 2 seats, monthly | $75.00 (minimum 3 seats enforced) |
| Studio, 25 seats, annual | $500.00 |
| Studio, 26 seats, annual | $518.00 (25 × 20 + 1 × 18) |
| Agency, 40 seats, annual | $1,232.00 (25 × 32 + 15 × 28.80); annual total $14,784.00; savings vs monthly $3,696.00/yr (monthly would be $1,540.00) |
| Agency, 120 seats, monthly | $4,380.00 (25 × 40 + 75 × 36 + 20 × 34) |
| Agency, 150 seats, annual, +3 TB | 25 × 32 + 75 × 28.80 + 50 × 27.20 + 30 = $4,350.00 |
| Any plan, 151 seats | recommendation `enterprise`, no totals |

## Comparison features `[feature.<key>]`

Values: ✓ = true, – = false, text as given. Columns Free / Studio / Agency / Enterprise.

| Group | Feature | Free | Studio | Agency | Enterprise |
|---|---|---|---|---|---|
| Portals & branding | Active client portals | 3 | Unlimited | Unlimited | Unlimited |
| | Clients and client reviewers | Unlimited | Unlimited | Unlimited | Unlimited |
| | Custom domain | – | ✓ | ✓ | ✓ |
| | Remove Ferrybox branding | – | ✓ | ✓ | ✓ |
| | Branded email sender | – | – | ✓ | ✓ |
| Review & approvals | Comments on images and PDFs | ✓ | ✓ | ✓ | ✓ |
| | Video and live-URL comments | – | ✓ | ✓ | ✓ |
| | Version compare | – | ✓ | ✓ | ✓ |
| | Approval reminders | – | ✓ | ✓ | ✓ |
| | Approval certificates (PDF) | – | – | ✓ | ✓ |
| Files & delivery | Storage | 5 GB | 1 TB | 5 TB | Custom |
| | Max file size | 2 GB | 20 GB | 50 GB | 100 GB |
| | Drive, Dropbox and Figma sync | – | ✓ | ✓ | ✓ |
| | Watermarked previews | – | – | ✓ | ✓ |
| Billing | Stripe invoices in portal | – | ✓ | ✓ | ✓ |
| | QuickBooks and Xero sync | – | – | ✓ | ✓ |
| Security & admin | SSO (Google, Microsoft) | – | – | ✓ | ✓ |
| | SAML SSO and SCIM | – | – | – | ✓ |
| | Roles and permissions | Basic | Basic | Advanced | Advanced |
| | Audit log | – | – | 90 days | Unlimited |
| | Data residency (EU/US) | – | – | – | ✓ |
| Support | Help center and email | ✓ | ✓ | ✓ | ✓ |
| | Response time | 3 days | 1 business day | 4 hours | 1 hour, 24/7 |
| | Guided onboarding | – | $490 | Included | Included |
| | Uptime SLA | – | – | 99.9% | 99.95% |

Tooltips: Custom domain – "Portals at clients.youragency.com instead of youragency.ferrybox.app." · Approval certificates – "A PDF with who approved what and when – handy to attach to invoices." · SCIM – "Add and remove users automatically from your identity provider."

## Integration categories `[intcat.<slug>]`

communication · design · project-management · files · billing · crm · websites · automation (title-cased in UI; order as listed)

## Integrations `[integration.<slug>]`

`featured` = shown on home (12). Setup: N = native, Z = via Zapier, A = API. Plan = minimum plan. Status available unless noted. Write `overview` (2 short paragraphs), 3–5 `capabilities` and 2–4 `setupSteps` per integration during seeding, in voice, specific to the tool.

| Name | Category | Short description | Setup | Plan | Featured |
|---|---|---|---|---|---|
| Slack | communication | Get approvals, comments and payments as Slack messages – and approve right from the thread. | N | Studio | ✓ |
| Microsoft Teams | communication | Post portal activity to the Teams channel for each client project. | N | Studio | ✓ |
| Gmail | communication | Turn a client email into a portal comment with one click from the Gmail sidebar. | N | Studio | |
| Zoom | communication | Attach call recordings to the project timeline and share the summary with the client. | N | Agency | |
| Figma | design | Share frames for review and keep them in sync – comments flow back into Figma. | N | Studio | ✓ |
| Adobe Creative Cloud | design | Publish versions from Photoshop, Illustrator and InDesign straight to a portal. | N | Agency | ✓ |
| Canva | design | Send Canva designs for client review without exporting a single PNG. | N | Studio | |
| Asana | project-management | Create Asana tasks from client comments and close the loop when they're resolved. | N | Studio | ✓ |
| ClickUp | project-management | Sync deliverables and due dates between ClickUp and the client portal. | N | Studio | |
| Monday.com | project-management | Update board status automatically when a client approves. | N | Studio | |
| Trello | project-management | Move cards when deliverables are approved or need changes. | Z | Studio | |
| Notion | project-management | Embed live portal status in your Notion project pages. | N | Studio | status: beta |
| Jira | project-management | Turn client feedback on live URLs into Jira issues with screenshots attached. | N | Agency | |
| Google Drive | files | Sync a Drive folder to a portal – new files show up as versions for review. | N | Studio | ✓ |
| Dropbox | files | Deliver approved files from Dropbox without expiring links. | N | Studio | ✓ |
| Box | files | Keep Box as the source of truth and use Ferrybox for review and delivery. | N | Agency | |
| Stripe | billing | Send invoices from the portal and get paid by card or bank transfer. | N | Studio | ✓ |
| QuickBooks | billing | Two-way invoice and payment sync with QuickBooks Online. | N | Agency | ✓ |
| Xero | billing | Two-way invoice and payment sync with Xero. | N | Agency | ✓ |
| Harvest | billing | Pull tracked time into invoices and show budget burn to clients. | N | Agency | status: comingSoon |
| HubSpot | crm | Create a client portal when a HubSpot deal is won, with contacts already invited. | N | Agency | ✓ |
| Pipedrive | crm | Open a portal from a won Pipedrive deal in one click. | Z | Studio | |
| Salesforce | crm | Sync accounts and contacts, and log portal activity on the account timeline. | N | Enterprise | |
| Webflow | websites | Collect client comments on Webflow staging sites, pinned to the element. | N | Studio | |
| WordPress | websites | Review WordPress staging pages with comments pinned to the live layout. | N | Studio | status: beta |
| GitHub | websites | Link pull requests to deliverables and show preview deploys to clients. | N | Agency | |
| Zapier | automation | Connect Ferrybox to 6,000+ apps with triggers for comments, approvals and payments. | N | Studio | |
| Make | automation | Build multi-step workflows on Ferrybox events in Make scenarios. | N | Studio | |

Logos: Simple Icons SVGs by slug (download at seed time, upload to Sanity); `brandColor` from Simple Icons' hex.

## Customer stories `[customer.<slug>]`

Logos from `brand/images/customers/<slug>.svg`. **Full stories** (body 500–700 words, challenge / what they changed / results) for the first three; the other three have a shorter body (250–300 words). Write bodies during seeding in voice, using the facts below – no invented facts beyond these.

| Slug | Company | Industry | Size | Location | Plan | Since | Featured |
|---|---|---|---|---|---|---|---|
| northfold | Northfold | Design studio | 24 people | Bristol, UK | Agency | 2024-03 | ✓ |
| parcel-and-pine | Parcel & Pine | Branding agency | 12 people | Portland, Oregon | Studio | 2023-09 | ✓ |
| brightwater-studio | Brightwater Studio | Video production | 40 people | Melbourne, Australia | Agency | 2024-06 | ✓ |
| okto-digital | Okto Digital | Web development | 65 people | Kraków, Poland | Agency | 2025-01 | |
| halcyon-collective | Halcyon Collective | Marketing agency | 120 people | Austin, Texas | Enterprise | 2025-04 | |
| tandem-works | Tandem Works | Product consultancy | 30 people | Barcelona, Spain | Studio | 2025-08 | |

| Slug | Title | Headline stat | Stats (3) | Quote |
|---|---|---|---|---|
| northfold | How Northfold cut approval time from 9 days to 3 | **3 days** – average approval, down from 9 | 3 days avg. approval · 70% fewer review emails · 14 hours a month back for each PM | "We used to spend Fridays chasing sign-offs. Now the portal does the chasing, and Fridays are for design again." – **Hannah Pryce**, Studio Director |
| parcel-and-pine | Parcel & Pine gets paid 16 days sooner | **16 days** – faster invoice payment | 16 days faster payment · 0 lost final files since switching · 1 afternoon to set up | "Clients approve the packaging and pay the invoice on the same screen. It sounds small. It changed our cash flow." – **Marcus Bell**, Co-founder |
| brightwater-studio | Brightwater Studio replaced four tools with one portal for video review | **4 → 1** – tools for client review and delivery | 52% fewer revision rounds · frame-accurate notes on every cut · 4 tools retired | "Timestamped comments ended the 'around the middle, the bit with the dog' feedback forever." – **Priya Raman**, Head of Post-production |
| okto-digital | Okto Digital onboards new clients in a day, not a week | **1 day** – client onboarding, down from 5 | 1-day onboarding · 38 active portals · 92% of clients log in without help | "Clients get a link and they're in. Our onboarding call is now about the project, not about passwords." – **Tomasz Wiśniewski**, Delivery Lead |
| halcyon-collective | Halcyon Collective rolls out SSO and audit trails to 120 people | **120** – people on SSO in a week | 120 seats rolled out in 7 days · 100% of approvals with an audit trail · 3 regions on EU/US data residency | "Our enterprise clients' legal teams stopped asking where approvals are recorded. We send them the certificate." – **Jordan Ellis**, VP Operations |
| tandem-works | Tandem Works keeps product decisions in one place | **2x** – faster design sign-off | 2x faster sign-off · 1 source of truth for decisions · 0 status meetings on Fridays | "Every decision has a timestamp and a name. When a stakeholder changes their mind, we can show them when they agreed." – **Laia Puig**, Design Director |

**Testimonials** `[testimonial.<slug>]`: one per story, same quote, linked to the story. Home uses `northfold`, Book a demo uses `parcel-and-pine`.

## Blog

**Categories** `[category.<slug>]`: Client work (`client-work`) – "Running projects with clients: approvals, feedback and handoffs." · Agency operations (`agency-operations`) – "Pricing, process and the business side of running an agency." · Product updates (`product`) – "Deep dives on what we build and why."

**Authors** `[author.<slug>]`:
| Slug | Name | Role | Bio |
|---|---|---|---|
| daniel-reyes | Daniel Reyes | Co-founder & CEO | Ran client services at two agencies for nine years before co-founding Ferrybox. Writes about agency economics. |
| maya-okafor | Maya Okafor | Co-founder & Head of Product | Former design lead who has sat on both sides of the approval email. Writes about product and review workflows. |
| sofia-lindqvist | Sofia Lindqvist | Customer Success Lead | Has onboarded more than 400 agencies onto Ferrybox. Writes about onboarding and process. |
| tom-whitaker | Tom Whitaker | Engineering Lead | Builds the review engine. Writes the occasional behind-the-scenes post. |

**Posts** `[post.<slug>]` – seed **12** so pagination (9 per page) has a second page: the 6 below in full, plus 6 shorter posts of 300–400 words listed after the table. Full posts: 900–1,300 words, at least 4 h2 sections (so the TOC shows), one callout, one list. Write them during seeding in voice from these outlines.

| Slug | Title | Category | Author | Date | Cover | Outline (h2s) |
|---|---|---|---|---|---|---|
| client-approvals | The anatomy of a fast client approval | client-work | maya-okafor | 2026-10-14 | client-approvals.jpg | Why approvals stall (unclear ask, too many reviewers, no deadline) · Ask for one decision at a time · Name the approver before you send · Make "approved" a button, not a sentence · What 312 agencies taught us about timing (Tuesday morning sends) |
| scope-creep | Scope creep starts in the feedback round | client-work | daniel-reyes | 2026-09-30 | scope-creep.jpg | The innocent "small change" · Separate feedback from new requests · Version numbers are a contract · A script for saying "that's a change request" kindly · Tracking change requests without a spreadsheet |
| agency-pricing | Per-project, retainer or per-seat: pricing your agency's work | agency-operations | daniel-reyes | 2026-09-12 | agency-pricing.jpg | Three models and who they suit · The hidden cost of unlimited revisions · How to price review rounds · Moving a client from project to retainer · A pricing page for an agency? |
| handoff-checklist | The final-delivery checklist we wish we'd had | client-work | sofia-lindqvist | 2026-08-27 | handoff-checklist.jpg | Why handoffs go wrong a year later · File naming that survives the client's intern · What to deliver beyond the files (fonts, licences, source) · Getting written sign-off · The checklist (as a list) |
| client-onboarding | Onboarding a new client in one afternoon | agency-operations | sofia-lindqvist | 2026-08-05 | client-onboarding.jpg | The first week sets the tone · The kickoff portal: what goes in it · Who's who on the client side · Setting the review rhythm · Templates for recurring project types |
| async-feedback | Async feedback that doesn't feel cold | client-work | maya-okafor | 2026-07-16 | async-feedback.jpg | When a call really is faster · Writing feedback requests clients can answer · Video walkthroughs (under 3 minutes) · Closing the loop visibly · What we changed in Ferrybox because of this |

Short posts (300–400 words, reuse covers in rotation, dates every ~2 weeks back from 2026-07-02): "Why we don't charge for client seats" (product, daniel-reyes) · "How we built frame-accurate video comments" (product, tom-whitaker) · "Five review-round rules for brand projects" (client-work, maya-okafor) · "The status call you can cancel" (client-work, sofia-lindqvist) · "Invoices next to the work: what changed for our customers" (agency-operations, daniel-reyes) · "Our two-week release rhythm" (product, tom-whitaker).

## Changelog `[changelog.<slug>]`

Body 60–150 words each, in voice, describing what changed and why.

| Date | Slug | Title | Types | Summary |
|---|---|---|---|---|
| 2026-10-22 | video-review | Frame-accurate video review | new | Clients can now comment on a specific frame of a video. Comments show as markers on the timeline. |
| 2026-10-08 | approval-reminders-v2 | Smarter approval reminders | improved | Reminders now skip weekends and the client's public holidays, and stop the moment someone opens the version. |
| 2026-09-24 | xero-sync | Two-way Xero sync | new | Invoices and payments now sync both ways with Xero, including partial payments. |
| 2026-09-10 | bulk-upload | Bulk upload with automatic versioning | new, improved | Drop a folder on a portal and Ferrybox matches files to existing deliverables as new versions. |
| 2026-08-27 | pdf-comments-fix | Fixes for PDF comments on rotated pages | fixed | Comments on rotated or mixed-size PDF pages now stay pinned to the right spot. |
| 2026-08-13 | approval-certificates | Approval certificates | new | Export a PDF record of who approved a deliverable, which version and when. |
| 2026-07-30 | custom-email-sender | Send portal emails from your domain | new | Agency plans can send portal notifications from their own domain, with SPF and DKIM set up in a guided flow. |
| 2026-07-16 | faster-portals | Portals load twice as fast | improved | We rebuilt the portal file grid; large projects with 2,000+ files open in under a second. |
| 2026-07-02 | live-url-comments | Comments on live URLs | new | Share a staging URL and let clients pin comments on the page itself – no browser extension needed. |
| 2026-06-18 | magic-link-expiry | Magic links that respect your security policy | improved, fixed | Set magic-link lifetime per workspace; fixed links expiring early for clients in UTC+13. |

## Redirects `[redirect.<n>]`

| Source | Destination | Permanent |
|---|---|---|
| `/features` | `/product` | true |
| `/stories/:slug` | `/customers/:slug` | true |
| `/blog/approval-reminders` | `/blog/client-approvals` | true |

## Site settings

- title: Ferrybox · description: The client portal for agencies. Share work, collect approvals and get paid – without the email chain.
- organization: name Ferrybox, logo `brand/logo/icon-512.png`, sameAs: none (fictional).
- announcement: enabled, text and link from 03.
- nav, footer, 404: from 03.
- disclaimer: "Ferrybox is a fictional company. This site is a portfolio project by Sergey Terehov." + link to the repo.
