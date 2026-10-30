import { CheckmarkCircleIcon } from '@sanity/icons/CheckmarkCircle'
import { defineArrayMember, defineField, defineType } from 'sanity'

export const FEATURE_GROUPS = [
  'Portals & branding',
  'Review & approvals',
  'Files & delivery',
  'Billing',
  'Security & admin',
  'Support',
]

interface PlanValue {
  plan?: { _ref?: string }
}

export const pricingFeature = defineType({
  name: 'pricingFeature',
  title: 'Comparison feature',
  type: 'document',
  icon: CheckmarkCircleIcon,
  fields: [
    defineField({
      name: 'group',
      type: 'string',
      options: { list: FEATURE_GROUPS },
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'label', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'tooltip', type: 'string', validation: (rule) => rule.max(160) }),
    defineField({ name: 'order', type: 'number', initialValue: 0 }),
    defineField({
      name: 'values',
      title: 'Value per plan',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'planValue',
          type: 'object',
          fields: [
            defineField({
              name: 'plan',
              type: 'reference',
              to: [{ type: 'pricingPlan' }],
              validation: (rule) => rule.required(),
            }),
            defineField({ name: 'included', type: 'boolean', initialValue: false }),
            defineField({
              name: 'text',
              type: 'string',
              description: 'Optional, shown instead of the check – e.g. "5 GB"',
            }),
          ],
          preview: {
            select: { plan: 'plan.name', included: 'included', text: 'text' },
            prepare: ({ plan, included, text }) => ({
              title: (plan as string | undefined) ?? 'No plan',
              subtitle: (text as string | undefined) ?? (included ? 'Included' : 'Not included'),
            }),
          },
        }),
      ],
      validation: (rule) =>
        rule.required().custom((values: PlanValue[] | undefined) => {
          const refs = (values ?? []).map((value) => value.plan?._ref).filter(Boolean)
          return new Set(refs).size === refs.length ? true : 'Each plan can appear only once'
        }),
    }),
  ],
  orderings: [{ title: 'Order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'label', subtitle: 'group' } },
})
