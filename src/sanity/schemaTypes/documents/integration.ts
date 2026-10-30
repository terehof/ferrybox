import { PlugIcon } from '@sanity/icons/Plug'
import { defineArrayMember, defineField, defineType } from 'sanity'

import { slugField } from '../../lib/slug'
import { HEX_COLOR, lengthBetween } from '../../lib/validation'

export const integration = defineType({
  name: 'integration',
  type: 'document',
  icon: PlugIcon,
  groups: [
    { name: 'content', title: 'Content', default: true },
    { name: 'settings', title: 'Settings' },
    { name: 'seo', title: 'SEO' },
  ],
  fields: [
    defineField({
      name: 'name',
      type: 'string',
      group: 'content',
      validation: (rule) => rule.required(),
    }),
    slugField({ source: 'name', group: 'content' }),
    defineField({
      name: 'shortDescription',
      type: 'string',
      group: 'content',
      description: 'Card text and meta description',
      validation: (rule) => [
        rule.required(),
        rule.custom((value?: string) => lengthBetween(value, 40, 120)).warning(),
      ],
    }),
    defineField({ name: 'overview', type: 'portableText', group: 'content' }),
    defineField({
      name: 'capabilities',
      type: 'array',
      group: 'content',
      of: [defineArrayMember({ type: 'string' })],
      validation: (rule) => rule.min(3).max(6),
    }),
    defineField({
      name: 'setupSteps',
      type: 'array',
      group: 'content',
      of: [defineArrayMember({ type: 'string' })],
      validation: (rule) => rule.min(2).max(5),
    }),
    defineField({
      name: 'logo',
      type: 'image',
      group: 'settings',
      options: { accept: 'image/svg+xml' },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'brandColor',
      type: 'string',
      group: 'settings',
      description: 'Hex, e.g. #4A154B',
      validation: (rule) => rule.regex(HEX_COLOR, { name: 'hex colour' }),
    }),
    defineField({
      name: 'category',
      type: 'reference',
      to: [{ type: 'integrationCategory' }],
      group: 'settings',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'setupType',
      type: 'string',
      group: 'settings',
      initialValue: 'native',
      options: {
        list: [
          { title: 'Native', value: 'native' },
          { title: 'Zapier', value: 'zapier' },
          { title: 'API', value: 'api' },
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'status',
      type: 'string',
      group: 'settings',
      initialValue: 'available',
      options: {
        list: [
          { title: 'Available', value: 'available' },
          { title: 'Beta', value: 'beta' },
          { title: 'Coming soon', value: 'comingSoon' },
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'minPlan',
      type: 'reference',
      to: [{ type: 'pricingPlan' }],
      group: 'settings',
    }),
    defineField({
      name: 'featured',
      type: 'boolean',
      group: 'settings',
      description: 'Shown on the home page',
      initialValue: false,
    }),
    defineField({ name: 'seo', type: 'seo', group: 'seo' }),
  ],
  orderings: [{ title: 'Name', name: 'name', by: [{ field: 'name', direction: 'asc' }] }],
  preview: { select: { title: 'name', subtitle: 'category.title', media: 'logo' } },
})
