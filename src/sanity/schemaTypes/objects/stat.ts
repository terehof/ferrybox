import { BarChartIcon } from '@sanity/icons/BarChart'
import { defineField, defineType } from 'sanity'

export const stat = defineType({
  name: 'stat',
  type: 'object',
  icon: BarChartIcon,
  fields: [
    defineField({
      name: 'value',
      type: 'string',
      description: 'e.g. "4.1 days"',
      validation: (rule) => rule.required().max(12),
    }),
    defineField({ name: 'label', type: 'string', validation: (rule) => rule.required().max(60) }),
    defineField({ name: 'footnote', type: 'string' }),
  ],
  preview: { select: { title: 'value', subtitle: 'label' } },
})
