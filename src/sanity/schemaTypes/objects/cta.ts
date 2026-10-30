import { LaunchIcon } from '@sanity/icons/Launch'
import { defineField, defineType } from 'sanity'

export const cta = defineType({
  name: 'cta',
  title: 'Call to action',
  type: 'object',
  icon: LaunchIcon,
  fields: [
    defineField({
      name: 'label',
      type: 'string',
      description: 'Start with a verb: "Book a demo", "Start free"',
      validation: (rule) => rule.required().min(2).max(30),
    }),
    defineField({ name: 'link', type: 'link', validation: (rule) => rule.required() }),
    defineField({
      name: 'style',
      type: 'string',
      initialValue: 'primary',
      options: {
        list: ['primary', 'secondary', 'ghost'],
        layout: 'radio',
        direction: 'horizontal',
      },
    }),
  ],
  preview: { select: { title: 'label', subtitle: 'style' } },
})
