import { ImageIcon } from '@sanity/icons/Image'
import { defineField, defineType } from 'sanity'

export const accessibleImage = defineType({
  name: 'accessibleImage',
  title: 'Image',
  type: 'image',
  icon: ImageIcon,
  options: { hotspot: true },
  fields: [
    defineField({
      name: 'alt',
      title: 'Alt text',
      type: 'string',
      description: "What the image shows, for people who can't see it",
      hidden: ({ parent }) => Boolean((parent as { decorative?: boolean } | undefined)?.decorative),
      validation: (rule) =>
        rule.max(140).custom((value: string | undefined, context) => {
          const parent = context.parent as { decorative?: boolean; asset?: unknown } | undefined
          if (!parent?.asset || parent.decorative) return true
          return value ? true : 'Alt text is required unless the image is decorative'
        }),
    }),
    defineField({
      name: 'decorative',
      type: 'boolean',
      description: 'Purely visual – screen readers will skip it',
      initialValue: false,
    }),
    defineField({ name: 'caption', type: 'string' }),
  ],
})
