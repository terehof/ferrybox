import { CommentIcon } from '@sanity/icons/Comment'
import { defineField, defineType } from 'sanity'

export const testimonial = defineType({
  name: 'testimonial',
  type: 'document',
  icon: CommentIcon,
  fields: [
    defineField({
      name: 'quote',
      type: 'text',
      rows: 4,
      validation: (rule) => rule.required().max(280),
    }),
    defineField({ name: 'personName', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'personRole', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'company', type: 'reference', to: [{ type: 'customerStory' }] }),
    defineField({ name: 'avatar', type: 'accessibleImage' }),
  ],
  preview: { select: { title: 'personName', subtitle: 'quote', media: 'avatar' } },
})
