import { CreditCardIcon } from '@sanity/icons/CreditCard'
import { defineArrayMember, defineField, defineType } from 'sanity'

import { slugField } from '../../lib/slug'

interface PlanPrices {
  priceMonthly?: number
  priceAnnual?: number
  isCustom?: boolean
  minSeats?: number
  maxSeats?: number
}

export const pricingPlan = defineType({
  name: 'pricingPlan',
  title: 'Pricing plan',
  type: 'document',
  icon: CreditCardIcon,
  fields: [
    defineField({ name: 'name', type: 'string', validation: (rule) => rule.required() }),
    slugField({ source: 'name' }),
    defineField({ name: 'order', type: 'number', validation: (rule) => rule.required().integer() }),
    defineField({ name: 'tagline', type: 'string', validation: (rule) => rule.max(80) }),
    defineField({
      name: 'isCustom',
      title: 'Custom pricing',
      type: 'boolean',
      description: 'Enterprise – no list price, "Talk to sales"',
      initialValue: false,
    }),
    defineField({
      name: 'priceMonthly',
      title: 'Price per seat, monthly billing (USD)',
      type: 'number',
      hidden: ({ document }) => Boolean(document?.isCustom),
      validation: (rule) => rule.min(0),
    }),
    defineField({
      name: 'priceAnnual',
      title: 'Price per seat per month, annual billing (USD)',
      type: 'number',
      hidden: ({ document }) => Boolean(document?.isCustom),
      validation: (rule) => rule.min(0),
    }),
    defineField({
      name: 'minSeats',
      type: 'number',
      validation: (rule) => rule.required().integer().min(1),
    }),
    defineField({ name: 'maxSeats', type: 'number', validation: (rule) => rule.integer().min(1) }),
    defineField({
      name: 'highlights',
      type: 'array',
      description: 'Card bullets',
      of: [defineArrayMember({ type: 'string' })],
      validation: (rule) => rule.required().min(4).max(7),
    }),
    defineField({ name: 'cta', type: 'cta', validation: (rule) => rule.required() }),
    defineField({ name: 'badge', type: 'string', description: 'e.g. "Most popular"' }),
  ],
  validation: (rule) =>
    rule.custom((document) => {
      const doc = document as PlanPrices | undefined
      if (!doc) return true
      if (!doc.isCustom && (doc.priceMonthly === undefined || doc.priceAnnual === undefined)) {
        return 'Set both prices, or mark the plan as custom'
      }
      if (
        doc.priceMonthly !== undefined &&
        doc.priceAnnual !== undefined &&
        doc.priceMonthly > 0 &&
        doc.priceAnnual >= doc.priceMonthly
      ) {
        return 'The annual price must be lower than the monthly price'
      }
      if (doc.minSeats !== undefined && doc.maxSeats !== undefined && doc.maxSeats < doc.minSeats) {
        return 'Max seats must be at least min seats'
      }
      return true
    }),
  orderings: [{ title: 'Order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: {
    select: { title: 'name', monthly: 'priceMonthly', custom: 'isCustom' },
    prepare: ({ title, monthly, custom }) => ({
      title: title as string,
      subtitle: custom
        ? 'Custom pricing'
        : `$${(monthly as number | undefined) ?? '–'} per seat / month`,
    }),
  },
})
