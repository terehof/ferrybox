# 06 – Forms and integrations

## Book a demo – multi-step form

### Steps and fields

| Step | Field | Type | Validation (zod) |
|---|---|---|---|
| 1 – You | `firstName` | text, `autocomplete="given-name"` | 1–60 chars, trimmed |
| | `lastName` | text, `autocomplete="family-name"` | 1–60 chars |
| | `email` | email, `autocomplete="email"` | valid email; **work email** – reject a short list of free providers (gmail.com, yahoo.com, hotmail.com, outlook.com, icloud.com, proton.me) with the message "Please use your work email – it helps us prepare the demo." *Soft:* in demo mode, allow them with a warning, since reviewers will use personal addresses. Controlled by `DEMO_ALLOW_FREE_EMAIL=true` |
| 2 – Your agency | `company` | text, `autocomplete="organization"` | 1–100 chars |
| | `website` | url | optional; valid URL; `https://` prefixed if missing |
| | `teamSize` | radio cards | enum: `1-9`, `10-24`, `25-49`, `50-149`, `150+` |
| | `role` | select | enum: Owner / Founder, Operations, Project / Account management, Design / Creative, Other |
| 3 – Your projects | `tools` | checkbox chips | array of enum (Slack, Asana, Figma, Google Drive, Dropbox, HubSpot, QuickBooks, Xero, Other), max 9 |
| | `painPoint` | radio | enum: Approvals take too long / Files are everywhere / Clients ask for status updates / Invoices get paid late / Something else |
| | `message` | textarea | optional, ≤ 1000 chars, character counter |
| | `plan` | hidden | from `?plan=` (`free` \| `studio` \| `agency` \| `enterprise` – the Free plan's CTA links here too), optional; an unknown value is dropped |
| | `cf-turnstile-response` | Turnstile widget | required, verified server-side |
| | `company_url` | **honeypot**, visually hidden, `tabindex="-1"`, `autocomplete="off"` | must be empty |
| | `startedAt` | hidden timestamp | submission < 3s after render → treated as bot |

One zod schema `demoRequestSchema` lives in `src/features/demo-form/schema.ts` and is split into `step1Schema`, `step2Schema`, `step3Schema` with `.pick()` – the **same schema** validates each step on the client and the whole payload in the Server Action.

### Behaviour

- **Progressive enhancement:** all three steps are rendered in one `<form action={serverAction}>`. With JS, steps 2–3 are hidden and "Continue" validates the current step client-side. Without JS, all fields show as one long form and submit normally; the Server Action validates and re-renders with errors. Turnstile without JS → the action rejects with a friendly "Please enable JavaScript to pass the spam check" message.
- Progress indicator: "Step 2 of 3 – Your agency", `<ol>` with `aria-current="step"`.
- "Back" keeps entered values. Moving between steps moves focus to the step heading.
- Errors: inline under the field, `aria-invalid`, `aria-describedby`; on submit failure focus moves to an error summary at the top listing links to the fields.
- Turnstile script loads **only when step 3 mounts** (`next/script` with `strategy="lazyOnload"` inside the step, or a manual loader) – keeps it off the critical path and out of the LCP.
- Submit uses `useActionState`; the button shows a spinner and is disabled while pending (`useFormStatus`).
- Pre-fill `plan` from the query string; show "You're asking about: Enterprise" chip.
- Success: the form is replaced by the success state from 03 (focus moves to its heading). Analytics event `demo_request_submitted` (Vercel Analytics custom event).

### Server Action `submitDemoRequest`

1. Parse `FormData` → object; `demoRequestSchema.safeParse`. On failure return `{ status: 'error', fieldErrors, values }` (values echoed back so no-JS users don't lose input).
2. Bot checks: honeypot empty, `startedAt` ≥ 3s ago, then **Turnstile siteverify** (`POST https://challenges.cloudflare.com/turnstile/v0/siteverify` with secret, token and the client IP from `headers()`). Failure → generic error, no detail.
3. Send two emails via **Resend** (React Email templates in `src/emails/`):
   - To the site owner (`DEMO_INBOX`): "New demo request – {company} ({teamSize})" with all fields, `reply_to` = the lead's email.
   - To the lead: "Thanks, {firstName} – about your Ferrybox demo" (plain, branded, no portfolio-demo note: the site already says it).
   - Sent together (`Promise.allSettled`); if the owner email fails, return an error; if only the confirmation fails, still succeed (log it). The confirmation's `reply_to` is `DEMO_INBOX`.
   - Locally (no `VERCEL_ENV`) without `RESEND_API_KEY` the emails are printed to the server console instead, so the form works end to end.
4. Return `{ status: 'success', firstName, email }`.
5. No database. Nothing is stored except what Resend keeps in its logs.

**Rate limiting:** no paid infra. Turnstile + honeypot + timing is the MVP. Phase 2: Upstash Redis free tier sliding window (5 requests / 10 min / IP).

### Acceptance criteria

- AC1 Unit tests for the schema (valid payload, each invalid field, free-email rule on/off).
- AC2 Submitting with JS disabled works end to end except Turnstile (shows the JS-required message).
- AC3 An integration test for the action with Resend and Turnstile mocked: success, validation error, honeypot, too-fast, Turnstile failure.
- AC4 Keyboard-only and screen-reader pass (VoiceOver quick check) through all steps.
- AC5 Turnstile uses the dummy test keys in development and preview (`1x00000000000000000000AA` / `1x0000000000000000000000000000000AA`), real keys only in production.
- AC6 Turnstile does not load before step 3.

## Resend setup

- Free plan; verify the sending subdomain (e.g. `mail.<author-domain>`) with the DNS records Resend gives (SPF, DKIM, optional DMARC).
- From: `Ferrybox Demo <demo@mail.<author-domain>>`.
- Templates with `@react-email/components`, previewable with `pnpm email:dev`.

## Cloudflare Turnstile

- Free; one widget, mode **Managed**, hostname = production subdomain + `localhost`.
- Rendered with explicit rendering (`turnstile.render`) into the step 3 container; theme follows the site theme.

## Draft mode and visual editing

Flow:
1. Editor opens the Presentation tool in `/studio`. It calls `/api/draft-mode/enable?sanity-preview-secret=…&sanity-preview-pathname=/pricing`.
2. The route (`defineEnableDraftMode({ client: client.withConfig({ token }) })`) validates the secret against Sanity and enables Next.js draft mode (cookie), then redirects to the path.
3. Pages see `draftMode().isEnabled === true` → fetch with `perspective: 'drafts'`, `stega: true`, token, no cache.
4. Root layout renders `<VisualEditing />` (from `next-sanity/visual-editing`, dynamically imported only in draft mode). It provides click-to-edit overlays and calls `router.refresh()` when content changes (`refresh` handler), so the iframe updates live.
5. `/api/draft-mode/disable` turns it off.

Tokens: `SANITY_API_READ_TOKEN` (Viewer) server-only, never prefixed `NEXT_PUBLIC_`.

## Sanity webhook → on-demand revalidation

- Sanity project → API → Webhooks: URL `https://<site>/api/revalidate`, trigger on create/update/delete, dataset `production`, drafts and versions off, HTTP POST, API version `v2025-02-19`, secret = `SANITY_REVALIDATE_SECRET`. Filter – every document type in the schema:
  ```groq
  _type in ["siteSettings", "listingSettings", "page", "post", "author", "category", "customerStory", "integration", "integrationCategory", "changelogEntry", "pricingPlan", "pricingFeature", "testimonial", "redirect"]
  ```
  Projection:
  ```groq
  { _type, _id, "slug": slug.current, "oldSlug": before().slug.current }
  ```
- Route handler: `parseBody(req, secret)` from `next-sanity/webhook` (verifies the signature, waits 3 s for Content Lake consistency; the site client reads the live API, not the CDN, so a re-render right after a publish never caches the previous version) → 401 on a missing or bad signature, 400 on a body that isn't JSON or lacks `_type`/`_id` → map to tags with the revalidation map from 02 (a pure function `tagsForDocument(body)`, unit-tested) → `revalidateTag(tag, 'max')` for each (`updateTag` only works in Server Actions; `'max'` serves the cached page while the new one renders) → respond `{ revalidated: tags }`.
- For `_type == 'redirect'` it calls the Vercel Deploy Hook URL (`VERCEL_DEPLOY_HOOK_URL`) instead.
- Logged as one JSON line (`{"event":"revalidate","type":"page","id":"…","tags":["page:pricing","sitemap"]}`) so it's visible in Vercel logs during the Loom recording.

## Third-party data (phase 2) – mock ATS

- A mock "Workable-like" API served from the same app at `/api/mock-ats/jobs` (static JSON with ~5 roles, artificial 300ms latency) or a JSON file on a free mock host.
- Fetched in a cached function with `cacheTag('jobs')` and `cacheLife('hours')`, validated with zod at the boundary (third-party data is untrusted) – demonstrates time-based revalidation where no webhook exists.
- Application form: Server Action, zod, file input (PDF/DOCX ≤ 5 MB, MIME + extension + size checked server-side), CV sent to the owner as a Resend attachment, no storage.

## Analytics

- **Vercel Web Analytics** and **Speed Insights** (both free on Hobby, cookieless, no consent banner needed). Custom event for the demo form submission.
- No Google Analytics, no tag manager, no chat widget.
