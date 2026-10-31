import {
  defineDocuments,
  defineLocations,
  type PresentationPluginOptions,
} from 'sanity/presentation'

import { ROUTES } from './links'

// Presentation tool wiring. `mainDocuments` tells the Studio which document a preview URL
// shows, so navigating the iframe opens the right form; `locations` lists where a document
// is used ("Used on" in the form header). Detail URLs come from ROUTES, like every link.

interface Selected {
  title?: string
  slug?: string
}

const HOME = `_id == *[_type == "siteSettings"][0].homePage._ref`

const LISTINGS = [
  { title: 'Integrations', href: '/integrations' },
  { title: 'Customer stories', href: '/customers' },
  { title: 'Blog', href: '/blog' },
  { title: 'Changelog', href: '/changelog' },
]

/** A collection item: its own page plus the listing that shows its card. */
const item = (route: (slug: string) => string, listing: { title: string; href: string }) =>
  defineLocations({
    select: { title: 'title', slug: 'slug.current' },
    resolve: (doc: Selected | null) =>
      doc?.slug
        ? { locations: [{ title: doc.title ?? 'Untitled', href: route(doc.slug) }, listing] }
        : { locations: [listing] },
  })

export const resolve: NonNullable<PresentationPluginOptions['resolve']> = {
  mainDocuments: defineDocuments([
    { route: '/', filter: `_type == "page" && ${HOME}` },
    { route: '/blog/category/:slug', filter: `_type == "category" && slug.current == $slug` },
    {
      route: '/blog/category/:slug/page/:page',
      filter: `_type == "category" && slug.current == $slug`,
    },
    { route: '/blog/page/:page', type: 'listingSettings' },
    { route: '/blog/:slug', filter: `_type == "post" && slug.current == $slug` },
    { route: '/customers/:slug', filter: `_type == "customerStory" && slug.current == $slug` },
    { route: '/integrations/:slug', filter: `_type == "integration" && slug.current == $slug` },
    { route: '/changelog/:slug', filter: `_type == "changelogEntry" && slug.current == $slug` },
    { route: ['/blog', '/customers', '/integrations', '/changelog'], type: 'listingSettings' },
    {
      route: '/:section/:slug',
      filter: `_type == "page" && slug.current == $section + "/" + $slug`,
    },
    { route: '/:slug', filter: `_type == "page" && slug.current == $slug && !(${HOME})` },
  ]),
  locations: {
    page: defineLocations({
      select: { title: 'title', slug: 'slug.current' },
      resolve: (doc: Selected | null) =>
        doc?.slug
          ? { locations: [{ title: doc.title ?? 'Untitled', href: ROUTES.page(doc.slug) }] }
          : null,
    }),
    post: item(ROUTES.post, { title: 'Blog', href: '/blog' }),
    category: item(ROUTES.category, { title: 'Blog', href: '/blog' }),
    customerStory: item(ROUTES.customerStory, { title: 'Customer stories', href: '/customers' }),
    integration: item(ROUTES.integration, { title: 'Integrations', href: '/integrations' }),
    changelogEntry: item(ROUTES.changelogEntry, { title: 'Changelog', href: '/changelog' }),
    author: defineLocations({
      locations: [{ title: 'Blog', href: '/blog' }],
      message: 'Shown on their posts',
    }),
    integrationCategory: defineLocations({
      locations: [{ title: 'Integrations', href: '/integrations' }],
    }),
    listingSettings: defineLocations({ locations: LISTINGS }),
    siteSettings: defineLocations({
      locations: [{ title: 'Home', href: '/' }],
      message: 'Header, footer and 404 copy appear on every page',
    }),
  },
}
