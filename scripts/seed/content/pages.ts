import { cta, ref, slug, stat, type SeedDocument } from '../helpers'
import { md } from '../portable-text'

const block = (type: string, fields: Record<string, unknown>) => ({ _type: type, ...fields })

const mock = (productMock: 'portal' | 'review' | 'approvals' | 'invoice') => ({
  _type: 'blockMedia',
  kind: 'productMock',
  productMock,
})

const feature = (icon: string, title: string, text: string) => ({
  _type: 'featureItem',
  icon,
  title,
  text,
})

const faqItem = (question: string, answer: string) => ({
  _type: 'faqItem',
  question,
  answer: md(answer),
})

const bookDemo = cta('Book a demo', '/book-a-demo')

const pillars = {
  review: block('featureSplit', {
    eyebrow: 'Review',
    heading: 'Feedback on the work, not about the work',
    text: 'Clients pin comments right on the design, the PDF, the video frame or the live staging URL. Every comment is tied to a version, so "the logo on the left one" stops being a sentence anyone has to decode.',
    bullets: [
      'Comments on images, PDFs, video and live URLs',
      'Version stacks with side-by-side compare',
      'Resolve, reply and mention without leaving the portal',
    ],
    media: mock('review'),
  }),
  approve: block('featureSplit', {
    eyebrow: 'Approve',
    heading: 'A clear yes, with a paper trail',
    text: 'One button, one decision, recorded with a name and a timestamp. Ferrybox nudges clients who go quiet and gives you an approval certificate to attach to the next invoice.',
    bullets: [
      'One-click approvals with optional sign-off note',
      'Automatic reminders after 2, 4 and 7 days',
      'Exportable approval history for every deliverable',
    ],
    media: mock('approvals'),
  }),
  getPaid: block('featureSplit', {
    eyebrow: 'Get paid',
    heading: 'Invoices next to the work they pay for',
    text: 'Send Stripe invoices from the same portal where the client just approved the work. They pay by card or bank transfer; you see it in QuickBooks or Xero the same minute.',
    bullets: [
      'Stripe invoices, card and bank payments',
      'Two-way sync with QuickBooks and Xero',
      "Payment reminders that don't sound like a debt collector",
    ],
    media: mock('invoice'),
  }),
}

const integrationsShowcase = block('integrationsShowcase', {
  heading: 'Works with the tools you already pay for',
  text: 'Pull files from Figma and Drive, push approvals to Slack and Asana, sync invoices to QuickBooks and Xero.',
  link: cta('Browse all integrations', '/integrations', 'ghost'),
  limit: 12,
})

const ctaBanner = block('ctaBanner', {
  heading: 'Your next project could be the calm one.',
  text: "Set up your first client portal in an afternoon. We'll help you move the projects you're running today.",
  ctas: [bookDemo, cta('Start free', '/pricing#free', 'secondary')],
  theme: 'dark',
})

const home: SeedDocument = {
  _id: 'page-home',
  _type: 'page',
  title: 'Home',
  slug: slug('home'),
  pageBuilder: [
    block('hero', {
      variant: 'split',
      eyebrow: 'Client portal for agencies',
      heading: 'Get work across.',
      subheading:
        'Ferrybox gives every client a branded portal to review work, approve deliverables and pay invoices – so your projects stop living in email threads.',
      ctas: [bookDemo, cta('See pricing', 'ref:page-pricing', 'secondary')],
      note: 'Free for up to 2 seats. Clients are always free.',
      media: mock('portal'),
    }),
    block('logoCloud', {
      heading: 'Trusted by 1,400+ agencies that would rather be doing the work',
      source: 'allCustomers',
    }),
    pillars.review,
    { ...pillars.approve, reverse: true },
    pillars.getPaid,
    block('stats', {
      heading: 'What changes in the first 90 days',
      items: [
        stat('4.1 days', 'average approval cycle, down from 9.2'),
        stat('11 days', 'faster invoice payment'),
        stat('62%', 'fewer "quick status calls"'),
        stat('0', 'passwords your clients have to remember'),
      ],
      footnote:
        'Median across 312 agencies that joined in 2025, measured 90 days after onboarding.',
    }),
    block('testimonialBlock', { testimonial: ref('testimonial-northfold') }),
    block('featureGrid', {
      heading: 'Everything the client side of a project needs',
      columns: 3,
      items: [
        feature(
          'globe',
          'Your domain, your brand',
          'Portals live at clients.youragency.com with your logo, colors and email sender.',
        ),
        feature(
          'link',
          'Magic-link access',
          'Clients click a link and they\'re in. No accounts, no passwords, no "I can\'t log in" emails.',
        ),
        feature(
          'folder',
          'Asset library',
          'Final files stay in one place for as long as the client needs them. No expiring transfer links.',
        ),
        feature(
          'timeline',
          'Project timeline',
          "Milestones, what's waiting on whom, and what's next – visible to the client without a status call.",
        ),
        feature(
          'shield',
          'Permissions that make sense',
          'Decide who sees drafts, who approves and who only sees finals.',
        ),
        feature(
          'bell',
          'Notifications people read',
          'A daily digest instead of 40 separate emails. Clients choose their channel.',
        ),
      ],
    }),
    integrationsShowcase,
    block('customerStoriesGrid', {
      heading: 'Agencies that stopped chasing approvals',
      mode: 'featured',
    }),
    ctaBanner,
  ],
}

const product: SeedDocument = {
  _id: 'page-product',
  _type: 'page',
  title: 'Product',
  slug: slug('product'),
  pageBuilder: [
    block('hero', {
      variant: 'centered',
      eyebrow: 'Product',
      heading: 'One portal for the client side of every project',
      subheading:
        'Share, review, approve, deliver and get paid – in a space that carries your brand, not ours.',
      ctas: [bookDemo],
      media: mock('portal'),
    }),
    block('stepList', {
      heading: 'How a project moves through Ferrybox',
      steps: [
        ['Share', 'Create a portal for the project and invite the client with a link.'],
        ['Review', 'Upload a version; the client comments right on it.'],
        ['Approve', 'The client approves with one click; you get a timestamped record.'],
        ['Deliver', 'Approved files move to the asset library automatically.'],
        ['Get paid', 'Send the invoice from the same place.'],
      ].map(([title, text]) => ({ _type: 'step', title, text })),
    }),
    block('featureSplit', {
      eyebrow: 'Share',
      heading: 'A portal that looks like you made it',
      text: 'Custom domain, your logo, your colors, emails from your address. Clients see your agency, not another SaaS login.',
      bullets: [
        'Portals on your own domain',
        'Your logo, colors and email sender',
        'Magic-link access for clients',
      ],
      media: mock('portal'),
      anchorId: 'share',
    }),
    { ...pillars.review, reverse: true, anchorId: 'review' },
    { ...pillars.approve, anchorId: 'approve' },
    block('featureSplit', {
      eyebrow: 'Deliver',
      heading: 'Final files, finally in one place',
      text: 'Approved versions land in the asset library with their approval record attached. Sync folders from Drive, Dropbox or Figma, or upload straight from your desktop.',
      bullets: [
        'Asset library with approval records',
        'Drive, Dropbox and Figma sync',
        'No expiring download links',
      ],
      media: mock('review'),
      reverse: true,
      anchorId: 'deliver',
    }),
    { ...pillars.getPaid, anchorId: 'get-paid' },
    block('featureGrid', {
      heading: 'And the details that save the afternoon',
      columns: 4,
      items: [
        feature(
          'layers',
          'Bulk upload',
          'Drag a folder in; files match existing deliverables as versions.',
        ),
        feature(
          'lock',
          'Watermarked previews',
          'Share drafts with a watermark until the work is paid for.',
        ),
        feature(
          'clock',
          'Due dates on deliverables',
          'Clients see what is due and when, right on the timeline.',
        ),
        feature(
          'check-circle',
          'Client-side to-do lists',
          'Everything waiting on the client, in one list they can tick off.',
        ),
        feature(
          'message-square',
          'Internal-only comments',
          'Discuss a version with your team without the client seeing it.',
        ),
        feature(
          'zap',
          'Templates for recurring projects',
          'Start a new portal from a template with the timeline already set.',
        ),
        feature(
          'users',
          'Read receipts on versions',
          'Know who opened a version before you send a reminder.',
        ),
        feature('shield', 'Audit log', 'Every approval and download recorded. On the Agency plan.'),
      ],
    }),
    integrationsShowcase,
    block('faq', {
      heading: 'Product questions',
      items: [
        faqItem(
          'Do my clients need to install anything?',
          'No. Clients open a link in their browser. On their phone it works the same way.',
        ),
        faqItem(
          "Can clients see each other's projects?",
          "Never. Each client sees only the portals they're invited to, and you control who sees drafts.",
        ),
        faqItem(
          'What file types can clients comment on?',
          'Images, PDFs, videos (frame-accurate) and live URLs. Other files can be shared and approved, without inline comments.',
        ),
        faqItem(
          'Can we use Ferrybox for internal approvals too?',
          "Yes – invite colleagues as reviewers. They don't take a paid seat unless they need to upload work.",
        ),
      ],
      anchorId: 'faq',
    }),
    ctaBanner,
  ],
}

const pricing: SeedDocument = {
  _id: 'page-pricing',
  _type: 'page',
  title: 'Pricing',
  slug: slug('pricing'),
  pageBuilder: [
    block('hero', {
      variant: 'centered',
      heading: 'Pay for your team. Never for your clients.',
      subheading:
        'Every plan includes unlimited clients and unlimited portals. Start free, upgrade when your team grows.',
    }),
    block('pricingTable', { defaultBilling: 'annual', anchorId: 'plans' }),
    block('pricingCalculator', {
      heading: 'Work out your number',
      text: 'Prices drop automatically above 25 seats.',
      anchorId: 'calculator',
    }),
    block('comparisonTable', { heading: 'Compare plans in detail', anchorId: 'compare' }),
    block('logoCloud', { source: 'allCustomers', compact: true }),
    block('faq', {
      heading: 'Pricing questions',
      items: [
        faqItem(
          'Who counts as a seat?',
          'Anyone on your team who uploads work or manages portals. Clients, client reviewers and internal reviewers who only comment are free.',
        ),
        faqItem(
          'How do volume discounts work?',
          'Seats 26–100 are 10% cheaper and seats 101–150 are 15% cheaper. The discount applies only to the seats in each band, and the calculator shows the exact number.',
        ),
        faqItem(
          'Can I switch between monthly and annual?',
          'Yes, at any time. Switching to annual applies the discount from your next billing date.',
        ),
        faqItem(
          "What happens when the free plan's limits are reached?",
          "Nothing gets deleted. You can keep viewing everything; you'll need to upgrade to create a fourth active portal.",
        ),
        faqItem(
          'Do you offer discounts for non-profits?',
          'Yes – 30% off Studio and Agency for registered non-profits. [Book a demo](/book-a-demo) and mention it.',
        ),
        faqItem(
          'Is there a setup fee?',
          'No. Agency and Enterprise include a guided onboarding session; Studio teams can book one for $490.',
        ),
      ],
      anchorId: 'faq',
    }),
    block('ctaBanner', {
      heading: 'Over 150 seats, or need SAML and data residency?',
      text: 'Enterprise plans include a security review, a named success manager and a 99.95% uptime SLA.',
      ctas: [cta('Talk to sales', '/book-a-demo?plan=enterprise')],
      theme: 'dark',
    }),
  ],
}

const about: SeedDocument = {
  _id: 'page-about',
  _type: 'page',
  title: 'About',
  slug: slug('about'),
  pageBuilder: [
    block('hero', {
      variant: 'centered',
      heading: 'We spent ten years chasing approvals. Then we built Ferrybox.',
      subheading:
        "Ferrybox started in 2022, when two people who'd run agency projects for a decade decided the client side of the work deserved better tools.",
    }),
    block('richText', {
      width: 'narrow',
      body: md(`
Daniel Reyes ran client services at two agencies for nine years. Maya Okafor led design teams that spent more time explaining which file was the latest than designing the next one. They met on a project where a logo took three weeks to approve – not because anyone disliked it, but because nobody was sure who was meant to say yes.

The tools agencies used were built for the people inside the agency. Clients got email threads, transfer links that expired and PDF invoices that arrived a week after the work. So Daniel and Maya built the tool from the other side: one place where a client reviews the work, approves it and pays for it, without creating an account.

Today Ferrybox is a team of 28 across nine countries. Some of us write about what we've learned on [the blog](/blog) – Daniel on agency economics, Maya on review workflows, Sofia Lindqvist on onboarding and Tom Whitaker on how the product is built.`),
    }),
    block('stats', {
      items: [
        stat('2022', 'founded'),
        stat('28', 'people'),
        stat('9', 'countries'),
        stat('1,400+', 'agencies'),
      ],
    }),
    block('featureGrid', {
      heading: 'How we work',
      columns: 4,
      items: [
        feature(
          'globe',
          'Remote-first',
          'No head office. We meet in person twice a year and work from wherever suits us.',
        ),
        feature(
          'zap',
          'We ship every two weeks',
          'Every second Tuesday, with a changelog entry for every change.',
        ),
        feature(
          'message-square',
          'We answer support ourselves',
          'Everyone, including the founders, spends time in support each month.',
        ),
        feature(
          'users',
          'Clients are always free',
          'Agencies pay for their team. Their clients never pay, on any plan.',
        ),
      ],
    }),
    ctaBanner,
    block('richText', {
      width: 'narrow',
      theme: 'muted',
      anchorId: 'about-this-site',
      body: md(`
**About this site:** Ferrybox is fictional. The company, customers, quotes and numbers are invented for a portfolio project by Sergey Terehov, a web developer. Integrations shown are not real partnerships. Source code: [GitHub](https://github.com/terehof/ferrybox).`),
    }),
  ],
}

const security: SeedDocument = {
  _id: 'page-security',
  _type: 'page',
  title: 'Security',
  slug: slug('security'),
  pageBuilder: [
    block('hero', {
      variant: 'centered',
      heading: 'Security at Ferrybox',
      subheading: "Your clients trust you with their unreleased work. Here's how we protect it.",
    }),
    block('featureGrid', {
      columns: 2,
      items: [
        feature(
          'lock',
          'Encryption',
          'Data is encrypted in transit with TLS 1.3 and at rest with AES-256.',
        ),
        feature(
          'users',
          'Single sign-on',
          'SSO with Google and Microsoft on Agency; SAML and SCIM on Enterprise.',
        ),
        feature(
          'globe',
          'Data residency',
          'Enterprise workspaces choose where their data is stored: the EU or the US.',
        ),
        feature(
          'check-circle',
          'Audit log',
          'Every approval and download is recorded with a name and a timestamp.',
        ),
        feature(
          'layers',
          'Backups',
          'Daily backups, kept for 30 days, stored separately from production data.',
        ),
        feature(
          'shield',
          'Responsible disclosure',
          'Found a vulnerability? Write to security@ferrybox.example and we will reply within two working days.',
        ),
      ],
    }),
    block('faq', {
      heading: 'Security questions',
      items: [
        faqItem(
          'How often is Ferrybox tested?',
          'An independent firm runs a penetration test once a year and after major changes to how we handle files or sign-in. Enterprise customers can request the summary under NDA.',
        ),
        faqItem(
          'Which sub-processors do you use?',
          'We keep a current list of sub-processors – hosting, email delivery and payments – with what each one processes and where. Enterprise customers are notified 30 days before a new one is added.',
        ),
        faqItem(
          'What happens to our data if we cancel?',
          'You can export everything for 30 days after cancelling. After that, your workspace and files are deleted, and removed from backups when they expire 30 days later.',
        ),
      ],
      anchorId: 'faq',
    }),
  ],
}

const legal = (key: 'privacy' | 'terms', title: string, body: string): SeedDocument => ({
  _id: `page-legal-${key}`,
  _type: 'page',
  title,
  slug: slug(`legal/${key}`),
  pageBuilder: [block('richText', { width: 'narrow', body: md(body) })],
})

const privacy = legal(
  'privacy',
  'Privacy',
  `
## This is a demo site

Ferrybox is a fictional company, and this site is a portfolio project by Sergey Terehov. There is no product, no accounts and no customer data behind it.

## What the demo form collects

If you fill in the [Book a demo](/book-a-demo) form, it collects your name, email address, company and message, along with the answers you choose in the form. They are sent by email to the site's developer through Resend, an email delivery service. They are not stored in a database.

Use a real email address only if you want a reply.

## Spam protection

The form uses Cloudflare Turnstile to check that it's being filled in by a person. Turnstile may process technical information about your browser to do that.

## Analytics

The site uses Vercel Web Analytics, which counts page views without cookies and without identifying you across sites.

## Questions

For anything about this page, write to the developer through the links in the site footer.`,
)

const terms = legal(
  'terms',
  'Terms',
  `
## No service is offered

Ferrybox is a fictional company. This site is a portfolio project by Sergey Terehov, built to show how a modern marketing site can be made. Nothing on it is an offer of a product or a service, and no contract can be formed through it.

## Content on this site

The companies, people, quotes, prices and numbers on this site are invented. Any resemblance to real agencies or people is a coincidence. Integration names and logos belong to their owners and are shown only to illustrate the design; they don't mean any partnership exists.

## The demo form

You can use the [Book a demo](/book-a-demo) form to send a message to the site's developer. Please don't send confidential information through it.

## Source code

The source code for this site is public on [GitHub](https://github.com/terehof/ferrybox). The text and images are part of the portfolio and aren't licensed for reuse.

## Changes

These terms may change as the project develops. The current version is always on this page.`,
)

export const pageDocs: SeedDocument[] = [home, product, pricing, about, security, privacy, terms]
