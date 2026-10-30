import { SearchIcon } from '@sanity/icons/Search'
import { defineField, defineType } from 'sanity'

import { lengthBetween } from '../../lib/validation'

export const seo = defineType({
  name: 'seo',
  title: 'SEO',
  type: 'object',
  icon: SearchIcon,
  description: 'Leave empty to use the document title and excerpt.',
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      validation: (rule) => rule.max(60).warning('Search results cut titles after ~60 characters'),
    }),
    defineField({
      name: 'description',
      type: 'text',
      rows: 2,
      validation: (rule) =>
        rule.custom((value?: string) => lengthBetween(value, 70, 160)).warning(),
    }),
    defineField({
      name: 'ogImage',
      title: 'Social share image',
      type: 'image',
      description: '1200×630. Generated automatically when empty.',
    }),
    defineField({
      name: 'noIndex',
      title: 'Hide from search engines',
      type: 'boolean',
      initialValue: false,
    }),
  ],
})
