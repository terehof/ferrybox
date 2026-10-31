import { ThListIcon } from '@sanity/icons/ThList'
import { defineArrayMember, defineField, defineType, type FieldDefinition } from 'sanity'

const listingFields = (extra: FieldDefinition[] = []) => [
  defineField({ name: 'heading', type: 'string', validation: (rule) => rule.required() }),
  defineField({ name: 'intro', type: 'text', rows: 3 }),
  ...extra,
  defineField({ name: 'seo', type: 'seo' }),
]

const listing = (name: string, title: string, extra?: FieldDefinition[]) =>
  defineField({
    name,
    title,
    type: 'object',
    group: name,
    fields: listingFields(extra),
  })

export const listingSettings = defineType({
  name: 'listingSettings',
  title: 'Listing pages copy',
  type: 'document',
  icon: ThListIcon,
  groups: [
    { name: 'integrations', title: 'Integrations', default: true },
    { name: 'customers', title: 'Customers' },
    { name: 'blog', title: 'Blog' },
    { name: 'changelog', title: 'Changelog' },
    { name: 'bookDemo', title: 'Book a demo' },
  ],
  fields: [
    listing('integrations', 'Integrations', [
      defineField({
        name: 'emptyStateText',
        type: 'string',
        description: '{q} is replaced with the search term; "ask us about it" links to the CTA',
      }),
      defineField({ name: 'bottomHeading', type: 'string' }),
      defineField({ name: 'bottomText', type: 'text', rows: 2 }),
      defineField({ name: 'bottomCta', type: 'cta' }),
    ]),
    listing('customers', 'Customer stories'),
    listing('blog', 'Blog'),
    listing('changelog', 'Changelog'),
    listing('bookDemo', 'Book a demo', [
      defineField({
        name: 'bullets',
        type: 'array',
        of: [defineArrayMember({ type: 'string' })],
        validation: (rule) => rule.max(5),
      }),
      defineField({ name: 'testimonial', type: 'reference', to: [{ type: 'testimonial' }] }),
      defineField({ name: 'successText', type: 'text', rows: 2 }),
    ]),
  ],
  preview: { prepare: () => ({ title: 'Listing pages copy' }) },
})
