import { CaseIcon } from '@sanity/icons/Case'
import { defineArrayMember, defineField, defineType } from 'sanity'

import { slugField } from '../../lib/slug'

export const INDUSTRIES = [
  'Design studio',
  'Branding agency',
  'Video production',
  'Web development',
  'Marketing agency',
  'Product consultancy',
]

export const customerStory = defineType({
  name: 'customerStory',
  title: 'Customer story',
  type: 'document',
  icon: CaseIcon,
  groups: [
    { name: 'story', title: 'Story', default: true },
    { name: 'company', title: 'Company' },
    { name: 'results', title: 'Results' },
    { name: 'seo', title: 'SEO' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Headline',
      type: 'string',
      group: 'story',
      validation: (rule) => rule.required().max(100),
    }),
    slugField({ source: 'companyName', group: 'story' }),
    defineField({
      name: 'coverImage',
      type: 'accessibleImage',
      group: 'story',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'body',
      type: 'portableText',
      group: 'story',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'quote',
      type: 'object',
      group: 'story',
      fields: [
        defineField({
          name: 'text',
          type: 'text',
          rows: 3,
          validation: (rule) => rule.required().max(280),
        }),
        defineField({ name: 'personName', type: 'string', validation: (rule) => rule.required() }),
        defineField({ name: 'personRole', type: 'string', validation: (rule) => rule.required() }),
        defineField({ name: 'personAvatar', type: 'accessibleImage' }),
      ],
    }),
    defineField({ name: 'featured', type: 'boolean', group: 'story', initialValue: false }),
    defineField({
      name: 'companyName',
      type: 'string',
      group: 'company',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'logo',
      type: 'image',
      group: 'company',
      description: 'Monochrome SVG that uses currentColor',
      options: { accept: 'image/svg+xml' },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'industry',
      type: 'string',
      group: 'company',
      options: { list: INDUSTRIES },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'teamSize',
      type: 'string',
      group: 'company',
      description: 'e.g. "24 people"',
    }),
    defineField({ name: 'location', type: 'string', group: 'company' }),
    defineField({
      name: 'plan',
      type: 'reference',
      to: [{ type: 'pricingPlan' }],
      group: 'company',
    }),
    defineField({ name: 'customerSince', type: 'date', group: 'company' }),
    defineField({
      name: 'integrationsUsed',
      type: 'array',
      group: 'company',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'integration' }] })],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'headlineStat',
      type: 'stat',
      group: 'results',
      description: 'The number on story cards',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'stats',
      type: 'array',
      group: 'results',
      of: [defineArrayMember({ type: 'stat' })],
      validation: (rule) => rule.required().length(3),
    }),
    defineField({ name: 'seo', type: 'seo', group: 'seo' }),
  ],
  preview: { select: { title: 'companyName', subtitle: 'title', media: 'coverImage' } },
})
