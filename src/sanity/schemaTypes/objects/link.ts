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

type LinkType = 'internal' | 'path' | 'external' | 'anchor'

// Site routes that aren't documents: listings (/blog), /book-a-demo?plan=…, /pricing#free.
const SITE_PATH = /^\/(?!\/)[^\s]*$/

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
          { title: 'Path on this site', value: 'path' },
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
      name: 'path',
      type: 'string',
      description: 'For routes without a document, e.g. /blog or /book-a-demo?plan=enterprise',
      hidden: hiddenUnless('type', 'path'),
      validation: (rule) =>
        rule.custom(requiredFor('path')).regex(SITE_PATH, { name: 'path starting with /' }),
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
      path: 'path',
      anchor: 'anchor',
    },
    prepare: (selection: Record<string, string | undefined>) => {
      const { type, title, name, path, external, anchor } = selection
      const label =
        type === 'external'
          ? external
          : type === 'path'
            ? path
            : type === 'anchor'
              ? `#${anchor ?? ''}`
              : (title ?? name)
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
