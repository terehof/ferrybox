import { BlockContentIcon } from '@sanity/icons/BlockContent'
import { CodeIcon } from '@sanity/icons/Code'
import { InfoOutlineIcon } from '@sanity/icons/InfoOutline'
import { defineArrayMember, defineField, defineType, type PortableTextBlock } from 'sanity'

import { firstBlockText } from '../../lib/preview'
import { findSkippedHeading } from '../../lib/validation'

const marks = {
  decorators: [
    { title: 'Strong', value: 'strong' },
    { title: 'Emphasis', value: 'em' },
    { title: 'Code', value: 'code' },
  ],
  annotations: [defineArrayMember({ name: 'link', type: 'link' })],
}

const lists = [
  { title: 'Bullet', value: 'bullet' },
  { title: 'Numbered', value: 'number' },
]

export const callout = defineType({
  name: 'callout',
  type: 'object',
  icon: InfoOutlineIcon,
  fields: [
    defineField({
      name: 'tone',
      type: 'string',
      initialValue: 'note',
      options: { list: ['tip', 'note', 'warning'], layout: 'radio', direction: 'horizontal' },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'body',
      type: 'portableTextSimple',
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: { tone: 'tone', body: 'body' },
    prepare: ({ tone, body }) => ({
      title: firstBlockText(body as PortableTextBlock[] | undefined) ?? 'Empty callout',
      subtitle: tone as string,
    }),
  },
})

export const codeBlock = defineType({
  name: 'codeBlock',
  title: 'Code',
  type: 'object',
  icon: CodeIcon,
  fields: [
    defineField({
      name: 'language',
      type: 'string',
      initialValue: 'ts',
      options: { list: ['ts', 'tsx', 'js', 'json', 'bash', 'css', 'html', 'groq'] },
    }),
    defineField({ name: 'filename', type: 'string' }),
    defineField({ name: 'code', type: 'text', rows: 8, validation: (rule) => rule.required() }),
  ],
  preview: { select: { title: 'filename', subtitle: 'language' } },
})

/** Article body: headings h2–h4, images, callouts and code. */
export const portableText = defineType({
  name: 'portableText',
  title: 'Rich text',
  type: 'array',
  icon: BlockContentIcon,
  of: [
    defineArrayMember({
      type: 'block',
      // No h1 – the page title is the h1.
      styles: [
        { title: 'Normal', value: 'normal' },
        { title: 'Heading 2', value: 'h2' },
        { title: 'Heading 3', value: 'h3' },
        { title: 'Heading 4', value: 'h4' },
        { title: 'Quote', value: 'blockquote' },
      ],
      lists,
      marks,
    }),
    defineArrayMember({ type: 'accessibleImage' }),
    defineArrayMember({ type: 'callout' }),
    defineArrayMember({ type: 'codeBlock' }),
  ],
  validation: (rule) =>
    rule.custom((blocks?: PortableTextBlock[]) => findSkippedHeading(blocks)).warning(),
})

/** Short text without headings – FAQ answers, callouts, the footer disclaimer. */
export const portableTextSimple = defineType({
  name: 'portableTextSimple',
  title: 'Simple rich text',
  type: 'array',
  icon: BlockContentIcon,
  of: [
    defineArrayMember({
      type: 'block',
      styles: [{ title: 'Normal', value: 'normal' }],
      lists,
      marks,
    }),
  ],
})
