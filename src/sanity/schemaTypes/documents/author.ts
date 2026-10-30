import { UserIcon } from '@sanity/icons/User'
import { defineArrayMember, defineField, defineType } from 'sanity'

import { slugField } from '../../lib/slug'
import { HTTPS_OR_MAILTO } from '../../lib/validation'

export const author = defineType({
  name: 'author',
  type: 'document',
  icon: UserIcon,
  fields: [
    defineField({ name: 'name', type: 'string', validation: (rule) => rule.required() }),
    slugField({ source: 'name' }),
    defineField({ name: 'role', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'avatar', type: 'accessibleImage' }),
    defineField({ name: 'bio', type: 'text', rows: 3, validation: (rule) => rule.max(280) }),
    defineField({
      name: 'social',
      type: 'array',
      of: [defineArrayMember({ type: 'url', validation: (rule) => rule.uri(HTTPS_OR_MAILTO) })],
    }),
  ],
  preview: { select: { title: 'name', subtitle: 'role', media: 'avatar' } },
})
