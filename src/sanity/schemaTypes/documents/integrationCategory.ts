import { FolderIcon } from '@sanity/icons/Folder'
import { defineField, defineType } from 'sanity'

import { slugField } from '../../lib/slug'

export const integrationCategory = defineType({
  name: 'integrationCategory',
  title: 'Integration category',
  type: 'document',
  icon: FolderIcon,
  fields: [
    defineField({ name: 'title', type: 'string', validation: (rule) => rule.required() }),
    slugField(),
    defineField({ name: 'order', type: 'number', initialValue: 0 }),
  ],
  orderings: [{ title: 'Order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'title', subtitle: 'slug.current' } },
})
