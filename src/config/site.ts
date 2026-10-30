// Header and footer content until it moves into the Sanity `siteSettings` document
// (same shape, so swapping the source won't touch the components).

export interface NavLink {
  label: string
  href: string
}

export interface FooterColumn {
  title: string
  links: NavLink[]
}

export const headerNav: NavLink[] = [
  { label: 'Product', href: '/product' },
  { label: 'Integrations', href: '/integrations' },
  { label: 'Customers', href: '/customers' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'Changelog', href: '/changelog' },
  { label: 'Blog', href: '/blog' },
]

export const headerCta: NavLink = { label: 'Book a demo', href: '/book-a-demo' }

export const footerColumns: FooterColumn[] = [
  {
    title: 'Product',
    links: [
      { label: 'Overview', href: '/product' },
      { label: 'Pricing', href: '/pricing' },
      { label: 'Integrations', href: '/integrations' },
      { label: 'Changelog', href: '/changelog' },
      { label: 'Security', href: '/security' },
    ],
  },
  {
    title: 'Customers',
    links: [
      { label: 'Customer stories', href: '/customers' },
      { label: 'Book a demo', href: '/book-a-demo' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: '/about' },
      { label: 'Blog', href: '/blog' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy', href: '/legal/privacy' },
      { label: 'Terms', href: '/legal/terms' },
    ],
  },
]

export const LOGIN_NOTE = "Demo site – there's no app behind this"

export const author = {
  name: 'Sergey Terehov',
  url: 'https://sergeyterehov.com',
  repoUrl: 'https://github.com/terehof/ferrybox',
}
