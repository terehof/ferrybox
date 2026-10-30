import { LinkIcon } from '@sanity/icons/Link'
import { defineField, defineType } from 'sanity'

import { hiddenUnless } from '../../lib/preview'
import { HTTPS_OR_MAILTO } from '../../lib/validation'

export const LINKABLE_TYPES = [
  'page',
  'post',
  'customerStory',
  'integration',
  'changelogEntry',
] as const

type LinkType = 'internal' | 'external' | 'anchor'

const requiredFor = (type: LinkType) => (value: unknown, context: { parent?: unknown }) => {
  const parent = context.parent as { type?: LinkType } | undefined
  if (parent?.type === type && !value) return 'Required'
  return true
}

export const link = defineType({
  name: 'link',
  type: 'object',
  icon: LinkIcon,
  fields: [
    defineField({
      name: 'type',
      type: 'string',
      initialValue: 'internal',
      options: {
        list: [
          { title: 'Page on this site', value: 'internal' },
          { title: 'External URL', value: 'external' },
          { title: 'Section on this page', value: 'anchor' },
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'internal',
      title: 'Page',
      type: 'reference',
      to: LINKABLE_TYPES.map((type) => ({ type })),
      hidden: hiddenUnless('type', 'internal'),
      validation: (rule) => rule.custom(requiredFor('internal')),
    }),
    defineField({
      name: 'external',
      title: 'URL',
      type: 'url',
      hidden: hiddenUnless('type', 'external'),
      validation: (rule) => rule.uri(HTTPS_OR_MAILTO).custom(requiredFor('external')),
    }),
    defineField({
      name: 'anchor',
      title: 'Section ID',
      type: 'string',
      description: 'The "Anchor ID" of a block on the page, without #',
      hidden: hiddenUnless('type', 'anchor'),
      validation: (rule) =>
        rule
          .custom(requiredFor('anchor'))
          .regex(/^[a-z0-9-]+$/, { name: 'anchor id', invert: false }),
    }),
    defineField({
      name: 'openInNewTab',
      type: 'boolean',
      initialValue: false,
      hidden: hiddenUnless('type', 'external'),
    }),
  ],
  preview: {
    select: {
      type: 'type',
      title: 'internal.title',
      name: 'internal.name',
      external: 'external',
      anchor: 'anchor',
    },
    prepare: (selection: Record<string, string | undefined>) => {
      const { type, title, name, external, anchor } = selection
      const label =
        type === 'external' ? external : type === 'anchor' ? `#${anchor ?? ''}` : (title ?? name)
      return { title: label ?? 'Empty link', subtitle: type ?? '' }
    },
  },
})

/** A link with its own label – navigation and footer items. */
export const navItem = defineType({
  name: 'navItem',
  title: 'Navigation item',
  type: 'object',
  icon: LinkIcon,
  fields: [
    defineField({ name: 'label', type: 'string', validation: (rule) => rule.required().max(30) }),
    defineField({ name: 'link', type: 'link', validation: (rule) => rule.required() }),
  ],
  preview: { select: { title: 'label', subtitle: 'link.internal.slug.current' } },
})
