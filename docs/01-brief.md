# 01 – Product and brand brief

## The product

**Ferrybox is the client portal for agencies.** One branded place where an agency's clients review work, approve deliverables, download files and pay invoices – instead of a dozen email threads, a shared Drive folder nobody can navigate and a PDF invoice that sits unread.

### Who it's for

| | |
|---|---|
| **Company profile** | Digital, creative and marketing agencies, studios and consultancies, 5–200 people |
| **Buyer** | Agency owner, managing director or head of operations |
| **Daily users** | Project managers, account managers, designers (internal seats) |
| **Their clients** | Marketing leads and founders at client companies – free, unlimited, no account setup beyond a magic link |

### The problem it solves

1. **Approvals drag.** "Did you see v3?" chains stretch a two-day review into two weeks. Nobody knows which version was approved.
2. **Files scatter.** Final assets live across Drive, Dropbox, WeTransfer links that expire and someone's desktop.
3. **Clients feel out of the loop**, so they ask for status calls that eat billable hours.
4. **Invoices get paid late** because they arrive detached from the work they pay for.

### How it works (product pillars)

| Pillar | One-liner | Key features |
|---|---|---|
| **Share** | Every project gets a branded portal on your domain | Custom domain, your logo and colors, project timeline, magic-link access |
| **Review** | Feedback on the work, not about the work | Comments pinned to images, PDFs, video timestamps and live URLs; version stacks |
| **Approve** | A clear yes, with a paper trail | One-click approvals, approval reminders, audit log, approval certificates (PDF) |
| **Deliver** | Final files in one place, forever | Asset library, expiring-link-free delivery, Figma and Drive sync |
| **Get paid** | Invoices next to the work they pay for | Stripe invoices in the portal, QuickBooks and Xero sync, payment reminders |

### Business model

Per internal seat, clients are always free and unlimited. Four plans: Free, Studio, Agency, Enterprise. Monthly or annual billing (annual saves 20%). Volume discounts above 25 seats. Exact numbers in [seed-content.md](seed-content.md#pricing-plans).

### Company facts (fictional, use consistently)

- Founded 2022 by two ex-agency people (Daniel Reyes, CEO; Maya Okafor, Head of Product).
- Remote-first, 28 people across 9 countries. No street address is published anywhere.
- 1,400+ agencies, 38,000 client portals, clients in 60+ countries.
- Average approval cycle drops from 9.2 to 4.1 days in the first quarter (the "headline stat").
- SOC 2 Type II is **not** claimed. Security page talks about encryption, EU/US data residency on Enterprise, SSO and audit logs – no fake certifications.

## Positioning

> For agencies that lose days to approval chains and scattered files, Ferrybox is the client portal that keeps every review, file and invoice in one branded place. Unlike project-management tools that clients never log into, Ferrybox is built for the client side of the work – nothing to learn, nothing to install.

**Competitive frame** (don't name competitors on the site): generic PM tools (Asana, Monday) are built for internal teams; file-transfer tools (WeTransfer, Drive) have no approvals; proofing tools (Filestage, Ziflow) have no delivery or invoicing.

## Messaging

- **Tagline:** Get work across.
- **Subline:** The client portal where agencies share work, collect approvals and get paid – without the email chain.
- **Metaphor:** a ferry carries work from the studio across to the client – calmly, on schedule, nothing lost overboard. Use the metaphor lightly (one nod per page at most); never write nautical puns in UI copy.
- **Proof points:** 4.1-day average approval cycle; clients never create a password; invoices paid 11 days faster on average.

## Tone of voice

Ferrybox sounds like a senior project manager who has seen every way a project can go sideways and isn't rattled by any of them.

| Do | Don't |
|---|---|
| Concrete numbers and specific scenarios ("v3 of the homepage, approved Tuesday at 4:12 pm") | Hype: "revolutionize", "seamless", "unlock", "supercharge", "game-changer", "AI-powered" |
| Short sentences. One idea each. | Exclamation marks |
| Dry, occasional humour about agency life | Jokes at clients' expense |
| Second person, active voice: "Your clients approve in one click." | Passive corporate voice: "Approvals can be facilitated…" |
| Plain words: "use", "help", "send" | Jargon: "leverage", "synergy", "best-in-class" |

**Microcopy rules:** sentence case for headings and buttons; buttons start with a verb ("Book a demo", "Start free"); numbers as digits; en dash for ranges (5–200); straight apostrophes; Oxford comma.

## Visual identity

### Palette

| Token | Hex | Use |
|---|---|---|
| `ink-950` | `#0B1420` | Dark-mode background |
| `ink-900` | `#0E1B2C` | Primary text on light, dark sections, logo |
| `ink-800` | `#13202F` | Dark-mode surfaces (cards) |
| `ink-700` | `#22344A` | Dark-mode borders, muted fills |
| `slate-500` | `#5B6B7F` | Secondary text on light (AA on paper) |
| `slate-300` | `#A9B4C2` | Secondary text on dark |
| `slate-200` | `#D9DEE5` | Borders on light |
| `paper-50` | `#F7F5F0` | Light background (warm off-white) |
| `white` | `#FFFFFF` | Cards on light |
| `signal-400` | `#FF7A45` | CTA hover background only (`ink-900` text 6.7:1). A darker hover can't work: `ink-900` on `#E04812` is 4.2:1 |
| `signal-500` | `#FF5A1F` | Primary CTA background, highlights, mark accent; focus ring on dark |
| `signal-700` | `#B83A0E` | Orange **text and links** on light (5.3:1 on paper) |
| `seaglass-500` | `#2BB3A3` | Accent: success, "approved" states, illustrations; text on dark (7.1:1) |
| `seaglass-700` | `#18736A` | Seaglass text on light (5.2:1 on paper) |

**Contrast rules (checked):** primary buttons are `signal-500` background with `ink-900` text (5.6:1). Never white text on orange. On dark, `signal-500` text is fine (5.9:1). Body text on paper uses `ink-900`; secondary uses `slate-500`. All text must pass WCAG AA; verify with the design tokens test (see 09).

Semantic tokens (CSS custom properties, swapped in dark mode): `--bg`, `--surface`, `--text`, `--text-muted`, `--border`, `--accent`, `--cta-bg`, `--cta-text`, `--focus-ring` (2px, 2px offset; `signal-700` on light because `signal-500` is only 2.9:1 on paper, `signal-500` on dark).

### Typography

| Role | Family | Weights | Notes |
|---|---|---|---|
| Display (h1–h3, stats) | **Bricolage Grotesque** (Google Fonts, variable) | 600–700 | `opsz` axis on; tight tracking (-0.02em) at large sizes |
| Body, UI | **Geist Sans** (`geist` package) | 400, 500, 600 | |
| Code, changelog versions, numbers in tables | **Geist Mono** | 400, 500 | Tabular figures |

Type scale (fluid with `clamp`): h1 40→64px, h2 32→44px, h3 22→28px, body 17px/1.6, small 14px. Max line length 68ch.

### Shape, space, motion

- Radius: 8px inputs and buttons, 16px cards, 24px large media. Borders 1px, no heavy shadows (one soft shadow token for floating elements).
- 8px spacing grid; section padding 96px desktop / 64px mobile.
- Signature graphic element: **two thin wave lines** (from the logo) used as section dividers and in the hero background. SVG, inline, decorative (`aria-hidden`).
- Product visuals are **built in HTML/CSS** (portal UI mock-ups with real-looking data), not screenshots – crisp at any size, theme-aware, cheap for performance.
- Motion: calm and short (150–300ms, ease-out). Reveal-on-scroll fades of 12px max. All motion disabled under `prefers-reduced-motion`.

### Logo

Files in [`/brand/logo`](../brand/logo): `mark.svg`, `mark-mono.svg` (currentColor), `logo-light.svg`, `logo-dark.svg`, `favicon.svg`, `icon-512.png`, `apple-touch-icon.png`.

Concept: a small ferry in signal orange – a box-shaped cabin (the "box") on a hull, riding two wave lines – next to a rounded geometric lowercase wordmark in ink. The wave lines are the source of the site's signature divider graphic. Preview sheet: [`brand/logo/preview.png`](../brand/logo/preview.png).

- Header uses the inline SVG lockup (no image request), height 28px.
- Clear space = height of the mark's box on every side. Minimum mark size 16px.
- Never recolor the mark outside the palette, never add effects.

### Imagery

- Photography: editorial, natural light, real-looking studio work, muted tones that sit next to navy and orange. No handshake stock, no people pointing at screens.
- Blog covers: flat geometric compositions on paper texture in the brand palette.
- Generation prompts for every image are in [`/brand/images/PROMPTS.md`](../brand/images/PROMPTS.md).
- Integration logos are the real third-party marks (from Simple Icons, CC0 icon set), shown monochrome in lists and in color on detail pages; the site disclaimer covers that the integrations are fictional.
