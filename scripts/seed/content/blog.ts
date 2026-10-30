import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { ref, slug, upload, type SeedDocument } from '../helpers'
import { md } from '../portable-text'

const categories = [
  [
    'client-work',
    'Client work',
    'Running projects with clients: approvals, feedback and handoffs.',
  ],
  [
    'agency-operations',
    'Agency operations',
    'Pricing, process and the business side of running an agency.',
  ],
  ['product', 'Product updates', 'Deep dives on what we build and why.'],
] as const

const authors = [
  [
    'daniel-reyes',
    'Daniel Reyes',
    'Co-founder & CEO',
    'Ran client services at two agencies for nine years before co-founding Ferrybox. Writes about agency economics.',
  ],
  [
    'maya-okafor',
    'Maya Okafor',
    'Co-founder & Head of Product',
    'Former design lead who has sat on both sides of the approval email. Writes about product and review workflows.',
  ],
  [
    'sofia-lindqvist',
    'Sofia Lindqvist',
    'Customer Success Lead',
    'Has onboarded more than 400 agencies onto Ferrybox. Writes about onboarding and process.',
  ],
  [
    'tom-whitaker',
    'Tom Whitaker',
    'Engineering Lead',
    'Builds the review engine. Writes the occasional behind-the-scenes post.',
  ],
] as const

type CategoryKey = (typeof categories)[number][0]
type AuthorKey = (typeof authors)[number][0]

interface Post {
  slug: string
  title: string
  excerpt: string
  category: CategoryKey
  author: AuthorKey
  date: string
  cover: string
  coverAlt: string
  featured?: boolean
}

const COVER_ALT = {
  'client-approvals':
    'Illustration of a document with a checkmark, reached by an orange arrow over wave lines',
  'scope-creep': 'Illustration of squares growing in size until they cross a dashed line',
  'agency-pricing':
    'Illustration of a balance scale above three stacks of coins of different heights',
  'handoff-checklist': 'Illustration of a checklist on a clipboard next to a parcel',
  'client-onboarding': 'Illustration of an open door with stepping stones leading to it',
  'async-feedback': 'Illustration of chat bubbles and a video message connected by a dotted line',
} as const

type Cover = keyof typeof COVER_ALT

const post = (value: Omit<Post, 'cover' | 'coverAlt'> & { cover: Cover }): Post => ({
  ...value,
  coverAlt: COVER_ALT[value.cover],
})

const posts: Post[] = [
  post({
    slug: 'client-approvals',
    title: 'The anatomy of a fast client approval',
    excerpt:
      'Fast approvals have little to do with the design. They come down to how you ask: one decision, one named approver and a date in the first line.',
    category: 'client-work',
    author: 'maya-okafor',
    date: '2026-10-14',
    cover: 'client-approvals',
    featured: true,
  }),
  post({
    slug: 'scope-creep',
    title: 'Scope creep starts in the feedback round',
    excerpt:
      'Scope creep rarely arrives as a big request. It comes in one small change at a time during review – which is also the easiest place to stop it, kindly.',
    category: 'client-work',
    author: 'daniel-reyes',
    date: '2026-09-30',
    cover: 'scope-creep',
  }),
  post({
    slug: 'agency-pricing',
    title: "Per-project, retainer or per-seat: pricing your agency's work",
    excerpt:
      'Three pricing models, who each one suits, and the hidden cost of "unlimited revisions" that quietly eats the margin on most agency projects.',
    category: 'agency-operations',
    author: 'daniel-reyes',
    date: '2026-09-12',
    cover: 'agency-pricing',
  }),
  post({
    slug: 'handoff-checklist',
    title: "The final-delivery checklist we wish we'd had",
    excerpt:
      'Handoff problems show up a year later, when someone on the client team needs a file. Here is a delivery checklist designed for that person.',
    category: 'client-work',
    author: 'sofia-lindqvist',
    date: '2026-08-27',
    cover: 'handoff-checklist',
  }),
  post({
    slug: 'client-onboarding',
    title: 'Onboarding a new client in one afternoon',
    excerpt:
      'The first week sets the tone for the whole relationship. A kickoff portal, a map of who is who and a template make onboarding take an afternoon.',
    category: 'agency-operations',
    author: 'sofia-lindqvist',
    date: '2026-08-05',
    cover: 'client-onboarding',
  }),
  post({
    slug: 'async-feedback',
    title: "Async feedback that doesn't feel cold",
    excerpt:
      'Most of what makes async feedback feel cold is how it is set up. Clear requests, short videos and visibly closing the loop bring the warmth back.',
    category: 'client-work',
    author: 'maya-okafor',
    date: '2026-07-16',
    cover: 'async-feedback',
  }),
  post({
    slug: 'dont-charge-for-client-seats',
    title: "Why we don't charge for client seats",
    excerpt:
      'Clients are free on every Ferrybox plan, and always will be. Here is the reasoning behind the pricing decision we get asked about most often.',
    category: 'product',
    author: 'daniel-reyes',
    date: '2026-07-02',
    cover: 'client-approvals',
  }),
  post({
    slug: 'frame-accurate-video-comments',
    title: 'How we built frame-accurate video comments',
    excerpt:
      'Timestamps are not frames. A short look at how video comments in Ferrybox land on the exact frame, even with variable frame-rate phone footage.',
    category: 'product',
    author: 'tom-whitaker',
    date: '2026-06-18',
    cover: 'scope-creep',
  }),
  post({
    slug: 'brand-review-rules',
    title: 'Five review-round rules for brand projects',
    excerpt:
      'Brand projects attract more review rounds than any other work. Five rules from agencies that keep identity reviews to three rounds or fewer.',
    category: 'client-work',
    author: 'maya-okafor',
    date: '2026-06-04',
    cover: 'agency-pricing',
  }),
  post({
    slug: 'cancel-the-status-call',
    title: 'The status call you can cancel',
    excerpt:
      'Most weekly status calls exist to answer one question: where are we? Make the answer visible to the client and the call has nothing left to do.',
    category: 'client-work',
    author: 'sofia-lindqvist',
    date: '2026-05-21',
    cover: 'handoff-checklist',
  }),
  post({
    slug: 'invoices-next-to-the-work',
    title: 'Invoices next to the work: what changed for our customers',
    excerpt:
      'Agencies that send invoices from the portal get paid 11 days faster on average. Mostly it comes down to timing and putting the context on screen.',
    category: 'agency-operations',
    author: 'daniel-reyes',
    date: '2026-05-07',
    cover: 'client-onboarding',
  }),
  post({
    slug: 'two-week-release-rhythm',
    title: 'Our two-week release rhythm',
    excerpt:
      'We ship Ferrybox every second Tuesday, with a changelog entry for every change. How the cycle runs, and why it beat weekly and monthly releases.',
    category: 'product',
    author: 'tom-whitaker',
    date: '2026-04-23',
    cover: 'async-feedback',
  }),
]

const POSTS_DIR = join(import.meta.dirname, 'posts')

export const categoryDocs: SeedDocument[] = categories.map(([key, title, description], index) => ({
  _id: `category-${key}`,
  _type: 'category',
  title,
  slug: slug(key),
  description,
  order: index + 1,
}))

export const authorDocs: SeedDocument[] = authors.map(([key, name, role, bio]) => ({
  _id: `author-${key}`,
  _type: 'author',
  name,
  slug: slug(key),
  role,
  bio,
  avatar: upload(`brand/images/authors/${key}.jpg`, { alt: name }),
}))

export const postDocs: SeedDocument[] = posts.map((value) => ({
  _id: `post-${value.slug}`,
  _type: 'post',
  title: value.title,
  slug: slug(value.slug),
  excerpt: value.excerpt,
  coverImage: upload(`brand/images/blog/${value.cover}.jpg`, { alt: value.coverAlt }),
  body: md(readFileSync(join(POSTS_DIR, `${value.slug}.md`), 'utf8')),
  author: ref(`author-${value.author}`),
  categories: [ref(`category-${value.category}`)],
  // 09:00 UTC, so the date is the same in every time zone the site is read in.
  publishedAt: `${value.date}T09:00:00Z`,
  featured: value.featured ?? false,
}))
