import { ImageIcon } from '@sanity/icons/Image'
import { defineField, defineType, type PreviewValue } from 'sanity'

import { hiddenUnless } from '../../lib/preview'

export const PRODUCT_MOCKS = ['portal', 'review', 'approvals', 'invoice'] as const

/** Media slot for hero and feature blocks: an image or one of the HTML product mocks. */
export const blockMedia = defineType({
  name: 'blockMedia',
  title: 'Media',
  type: 'object',
  icon: ImageIcon,
  fields: [
    defineField({
      name: 'kind',
      type: 'string',
      initialValue: 'productMock',
      options: {
        list: [
          { title: 'Product mock-up', value: 'productMock' },
          { title: 'Image', value: 'image' },
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'productMock',
      type: 'string',
      options: { list: [...PRODUCT_MOCKS] },
      hidden: hiddenUnless('kind', 'productMock'),
      validation: (rule) =>
        rule.custom((value, context) =>
          (context.parent as { kind?: string } | undefined)?.kind === 'productMock' && !value
            ? 'Pick a mock-up'
            : true,
        ),
    }),
    defineField({
      name: 'image',
      type: 'accessibleImage',
      hidden: hiddenUnless('kind', 'image'),
      validation: (rule) =>
        rule.custom((value, context) =>
          (context.parent as { kind?: string } | undefined)?.kind === 'image' && !value
            ? 'Add an image'
            : true,
        ),
    }),
  ],
  preview: {
    select: { kind: 'kind', mock: 'productMock', media: 'image' },
    prepare: ({ kind, mock, media }) => ({
      title: kind === 'image' ? 'Image' : `Mock-up: ${(mock as string | undefined) ?? '–'}`,
      media: media as PreviewValue['media'],
    }),
  },
})
