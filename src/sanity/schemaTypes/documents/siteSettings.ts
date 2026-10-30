import { CogIcon } from '@sanity/icons/Cog'
import { defineArrayMember, defineField, defineType } from 'sanity'

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  icon: CogIcon,
  groups: [
    { name: 'general', title: 'General', default: true },
    { name: 'navigation', title: 'Navigation' },
    { name: 'footer', title: 'Footer' },
    { name: 'seo', title: 'SEO' },
  ],
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      group: 'general',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'description',
      type: 'text',
      rows: 2,
      group: 'general',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'homePage',
      type: 'reference',
      to: [{ type: 'page' }],
      group: 'general',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'announcement',
      type: 'object',
      group: 'general',
      options: { collapsible: true },
      fields: [
        defineField({ name: 'enabled', type: 'boolean', initialValue: false }),
        defineField({
          name: 'text',
          type: 'string',
          validation: (rule) =>
            rule
              .max(90)
              .custom((value, context) =>
                (context.parent as { enabled?: boolean } | undefined)?.enabled && !value
                  ? 'Required while the announcement is on'
                  : true,
              ),
        }),
        defineField({ name: 'link', type: 'navItem' }),
      ],
    }),
    defineField({
      name: 'headerNav',
      type: 'array',
      group: 'navigation',
      of: [defineArrayMember({ type: 'navItem' })],
      validation: (rule) => rule.max(7),
    }),
    defineField({ name: 'headerCta', type: 'cta', group: 'navigation' }),
    defineField({
      name: 'footerColumns',
      type: 'array',
      group: 'footer',
      validation: (rule) => rule.max(4),
      of: [
        defineArrayMember({
          name: 'footerColumn',
          type: 'object',
          fields: [
            defineField({ name: 'title', type: 'string', validation: (rule) => rule.required() }),
            defineField({
              name: 'links',
              type: 'array',
              of: [defineArrayMember({ type: 'navItem' })],
              validation: (rule) => rule.required().min(1),
            }),
          ],
          preview: { select: { title: 'title' } },
        }),
      ],
    }),
    defineField({
      name: 'disclaimer',
      type: 'portableTextSimple',
      group: 'footer',
      description: 'Shown in the footer on every page',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'notFound',
      title: '404 page',
      type: 'object',
      group: 'general',
      options: { collapsible: true, collapsed: true },
      fields: [
        defineField({ name: 'heading', type: 'string', validation: (rule) => rule.required() }),
        defineField({ name: 'text', type: 'text', rows: 2 }),
        defineField({ name: 'links', type: 'array', of: [defineArrayMember({ type: 'navItem' })] }),
      ],
    }),
    defineField({ name: 'defaultSeo', type: 'seo', group: 'seo' }),
    defineField({
      name: 'organization',
      type: 'object',
      group: 'seo',
      description: 'Used in structured data (JSON-LD)',
      fields: [
        defineField({ name: 'name', type: 'string', validation: (rule) => rule.required() }),
        defineField({ name: 'logo', type: 'image' }),
        defineField({ name: 'sameAs', type: 'array', of: [defineArrayMember({ type: 'url' })] }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: 'Site settings' }) },
})
