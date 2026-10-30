import { RocketIcon } from '@sanity/icons/Rocket'
import { defineArrayMember, defineField, defineType } from 'sanity'

import { slugField } from '../../lib/slug'

export const changelogEntry = defineType({
  name: 'changelogEntry',
  title: 'Changelog entry',
  type: 'document',
  icon: RocketIcon,
  fields: [
    defineField({ name: 'title', type: 'string', validation: (rule) => rule.required() }),
    slugField(),
    defineField({
      name: 'date',
      type: 'date',
      initialValue: () => new Date().toISOString().slice(0, 10),
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'types',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
      options: {
        list: [
          { title: 'New', value: 'new' },
          { title: 'Improved', value: 'improved' },
          { title: 'Fixed', value: 'fixed' },
        ],
        layout: 'grid',
      },
      validation: (rule) => rule.required().min(1).unique(),
    }),
    defineField({
      name: 'summary',
      type: 'text',
      rows: 2,
      description: 'Used in the RSS feed and meta description',
      validation: (rule) => rule.required().max(200),
    }),
    defineField({ name: 'image', type: 'accessibleImage' }),
    defineField({ name: 'body', type: 'portableText', validation: (rule) => rule.required() }),
  ],
  orderings: [
    { title: 'Newest first', name: 'dateDesc', by: [{ field: 'date', direction: 'desc' }] },
  ],
  preview: { select: { title: 'title', subtitle: 'date', media: 'image' } },
})
