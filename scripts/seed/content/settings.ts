import { cta, nav, ref, upload, type SeedDocument } from '../helpers'
import { md } from '../portable-text'

const REPO_URL = 'https://github.com/terehof/ferrybox'

export const siteSettings: SeedDocument = {
  _id: 'siteSettings',
  _type: 'siteSettings',
  title: 'Ferrybox',
  description:
    'The client portal for agencies. Share work, collect approvals and get paid – without the email chain.',
  homePage: ref('page-home'),
  announcement: {
    enabled: true,
    text: 'New: Video review with frame-accurate comments.',
    link: nav('See what changed', 'ref:changelog-video-review'),
  },
  headerNav: [
    nav('Product', 'ref:page-product'),
    nav('Integrations', '/integrations'),
    nav('Customers', '/customers'),
    nav('Pricing', 'ref:page-pricing'),
    nav('Changelog', '/changelog'),
    nav('Blog', '/blog'),
  ],
  headerCta: cta('Book a demo', '/book-a-demo'),
  footerColumns: [
    {
      _type: 'footerColumn',
      title: 'Product',
      links: [
        nav('Overview', 'ref:page-product'),
        nav('Pricing', 'ref:page-pricing'),
        nav('Integrations', '/integrations'),
        nav('Changelog', '/changelog'),
        nav('Security', 'ref:page-security'),
      ],
    },
    {
      _type: 'footerColumn',
      title: 'Customers',
      links: [nav('Customer stories', '/customers'), nav('Book a demo', '/book-a-demo')],
    },
    {
      _type: 'footerColumn',
      title: 'Company',
      // Careers comes back in phase 2.
      links: [nav('About', 'ref:page-about'), nav('Blog', '/blog')],
    },
    {
      _type: 'footerColumn',
      title: 'Legal',
      links: [nav('Privacy', 'ref:page-legal-privacy'), nav('Terms', 'ref:page-legal-terms')],
    },
  ],
  disclaimer: md(
    `**Ferrybox is a fictional company.** This site is a portfolio project by [Sergey Terehov](https://sergeyterehov.com) – [see how it's built](${REPO_URL}).`,
  ),
  notFound: {
    heading: 'This page missed the boat.',
    text: "The link might be old, or the page moved. Here's where people usually head next:",
    links: [
      nav('Home', '/'),
      nav('Pricing', 'ref:page-pricing'),
      nav('Customer stories', '/customers'),
      nav('Blog', '/blog'),
    ],
  },
  defaultSeo: {
    _type: 'seo',
    title: 'Ferrybox – the client portal for agencies',
    description:
      'Share work, collect approvals and get paid in one branded client portal – without the email chain. Clients are always free.',
  },
  organization: {
    name: 'Ferrybox',
    logo: upload('brand/logo/icon-512.png', { type: 'image' }),
  },
}

export const listingSettings: SeedDocument = {
  _id: 'listingSettings',
  _type: 'listingSettings',
  integrations: {
    heading: 'Integrations',
    intro:
      'Ferrybox connects to 28 tools agencies already use – so files, approvals and invoices go where your team works.',
    emptyStateText: 'No integrations match "{q}". Try a different word, or ask us about it.',
    bottomHeading: "Don't see your tool?",
    bottomText: 'Connect anything with Zapier, Make or our REST API.',
    bottomCta: cta('Book a demo', '/book-a-demo'),
  },
  customers: {
    heading: 'Customer stories',
    intro: 'How agencies use Ferrybox to shorten approvals, deliver cleanly and get paid on time.',
  },
  blog: {
    heading: 'The Ferrybox blog',
    intro:
      'Practical notes on running client work – approvals, pricing, handoffs and the occasional war story.',
  },
  changelog: {
    heading: 'Changelog',
    intro: 'New features, improvements and fixes, shipped every two weeks.',
  },
  bookDemo: {
    heading: 'See Ferrybox with your own projects',
    intro:
      "A 30-minute call with someone who has run agency projects. Bring a real project – we'll set up a portal for it while we talk.",
    bullets: [
      'A walkthrough built around your workflow',
      'Pricing for your team size, including volume discounts',
      "Migration help for projects you're running today",
    ],
    testimonial: ref('testimonial-parcel-and-pine'),
    successText:
      "We'll email {email} within one business day with a few times that work. In the meantime, here's how Northfold cut approvals from 9 days to 3.",
  },
}

export const redirectDocs: SeedDocument[] = [
  ['/features', '/product'],
  ['/stories/:slug', '/customers/:slug'],
  ['/blog/approval-reminders', '/blog/client-approvals'],
].map(([source, destination], index) => ({
  _id: `redirect-${index + 1}`,
  _type: 'redirect',
  source,
  destination,
  permanent: true,
}))
