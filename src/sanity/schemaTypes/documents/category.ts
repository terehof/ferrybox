import { TagIcon } from '@sanity/icons/Tag'
import { defineField, defineType } from 'sanity'

import { slugField } from '../../lib/slug'

export const category = defineType({
  name: 'category',
  type: 'document',
  icon: TagIcon,
  fields: [
    defineField({ name: 'title', type: 'string', validation: (rule) => rule.required() }),
    slugField(),
    defineField({
      name: 'description',
      type: 'text',
      rows: 2,
      description: 'Shown on the category page and used as its meta description',
      validation: (rule) => rule.required().max(160),
    }),
    defineField({ name: 'order', type: 'number', initialValue: 0 }),
  ],
  orderings: [{ title: 'Order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'title', subtitle: 'slug.current' } },
})
