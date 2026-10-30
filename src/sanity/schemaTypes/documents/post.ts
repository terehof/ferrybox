import { DocumentTextIcon } from '@sanity/icons/DocumentText'
import { defineArrayMember, defineField, defineType, type PreviewValue } from 'sanity'

import { slugField } from '../../lib/slug'
import { lengthBetween } from '../../lib/validation'

export const post = defineType({
  name: 'post',
  type: 'document',
  icon: DocumentTextIcon,
  groups: [
    { name: 'content', title: 'Content', default: true },
    { name: 'settings', title: 'Settings' },
    { name: 'seo', title: 'SEO' },
  ],
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      group: 'content',
      validation: (rule) => rule.required().max(90),
    }),
    slugField({ group: 'content' }),
    defineField({
      name: 'excerpt',
      type: 'text',
      rows: 3,
      group: 'content',
      validation: (rule) => [
        rule.required(),
        rule.custom((value?: string) => lengthBetween(value, 120, 200)).warning(),
      ],
    }),
    defineField({
      name: 'coverImage',
      type: 'accessibleImage',
      group: 'content',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'body',
      type: 'portableText',
      group: 'content',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'author',
      type: 'reference',
      to: [{ type: 'author' }],
      group: 'settings',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'categories',
      type: 'array',
      group: 'settings',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'category' }] })],
      validation: (rule) => rule.required().min(1).max(2).unique(),
    }),
    defineField({
      name: 'publishedAt',
      type: 'datetime',
      group: 'settings',
      initialValue: () => new Date().toISOString(),
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'featured', type: 'boolean', group: 'settings', initialValue: false }),
    defineField({
      name: 'relatedPosts',
      type: 'array',
      group: 'settings',
      description: 'Optional. Empty = same category first, then newest.',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'post' }] })],
      validation: (rule) => rule.max(3).unique(),
    }),
    defineField({ name: 'seo', type: 'seo', group: 'seo' }),
  ],
  orderings: [
    {
      title: 'Newest first',
      name: 'publishedAtDesc',
      by: [{ field: 'publishedAt', direction: 'desc' }],
    },
  ],
  preview: {
    select: { title: 'title', author: 'author.name', date: 'publishedAt', media: 'coverImage' },
    prepare: ({ title, author, date, media }) => ({
      title: title as string,
      subtitle: [author, typeof date === 'string' ? date.slice(0, 10) : undefined]
        .filter(Boolean)
        .join(' · '),
      media: media as PreviewValue['media'],
    }),
  },
})
