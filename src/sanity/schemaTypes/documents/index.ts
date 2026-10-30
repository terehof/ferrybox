import { author } from './author'
import { category } from './category'
import { changelogEntry } from './changelogEntry'
import { customerStory } from './customerStory'
import { integration } from './integration'
import { integrationCategory } from './integrationCategory'
import { listingSettings } from './listingSettings'
import { page } from './page'
import { post } from './post'
import { pricingFeature } from './pricingFeature'
import { pricingPlan } from './pricingPlan'
import { redirect } from './redirect'
import { siteSettings } from './siteSettings'
import { testimonial } from './testimonial'

export const documentTypes = [
  siteSettings,
  listingSettings,
  page,
  post,
  author,
  category,
  customerStory,
  integration,
  integrationCategory,
  changelogEntry,
  pricingPlan,
  pricingFeature,
  testimonial,
  redirect,
]

/** Documents with a fixed ID – one each, no create or delete. */
export const SINGLETON_TYPES = new Set(['siteSettings', 'listingSettings'])
