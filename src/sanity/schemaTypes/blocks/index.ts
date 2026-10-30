import { BlockContentIcon } from '@sanity/icons/BlockContent'
import { ControlsIcon } from '@sanity/icons/Controls'
import { CommentIcon } from '@sanity/icons/Comment'
import { CreditCardIcon } from '@sanity/icons/CreditCard'
import { HelpCircleIcon } from '@sanity/icons/HelpCircle'
import { ImagesIcon } from '@sanity/icons/Images'
import { LaunchIcon } from '@sanity/icons/Launch'
import { OlistIcon } from '@sanity/icons/Olist'
import { PlugIcon } from '@sanity/icons/Plug'
import { ProjectsIcon } from '@sanity/icons/Projects'
import { SplitHorizontalIcon } from '@sanity/icons/SplitHorizontal'
import { StackCompactIcon } from '@sanity/icons/StackCompact'
import { StarIcon } from '@sanity/icons/Star'
import { ThLargeIcon } from '@sanity/icons/ThLarge'
import { TrendUpwardIcon } from '@sanity/icons/TrendUpward'
import { defineArrayMember, defineField } from 'sanity'

import { FEATURE_ICONS } from '../../lib/icons'
import { hiddenUnless } from '../../lib/preview'

import { defineBlock } from './defineBlock'

const heading = (required = false) =>
  defineField({
    name: 'heading',
    type: 'string',
    validation: (rule) => (required ? rule.required().max(90) : rule.max(90)),
  })

const ctas = defineField({
  name: 'ctas',
  title: 'Buttons',
  type: 'array',
  of: [defineArrayMember({ type: 'cta' })],
  validation: (rule) => rule.max(2),
})

export const hero = defineBlock({
  name: 'hero',
  title: 'Hero',
  icon: StarIcon,
  fields: [
    defineField({
      name: 'variant',
      type: 'string',
      initialValue: 'split',
      options: { list: ['centered', 'split'], layout: 'radio', direction: 'horizontal' },
    }),
    defineField({ name: 'eyebrow', type: 'string', validation: (rule) => rule.max(40) }),
    defineField({
      name: 'heading',
      type: 'string',
      description: 'The page h1',
      validation: (rule) => rule.required().max(80),
    }),
    defineField({ name: 'subheading', type: 'text', rows: 3, validation: (rule) => rule.max(220) }),
    ctas,
    defineField({ name: 'note', type: 'string', description: 'Small print under the buttons' }),
    defineField({ name: 'media', type: 'blockMedia' }),
  ],
})

export const logoCloud = defineBlock({
  name: 'logoCloud',
  title: 'Logo cloud',
  icon: ImagesIcon,
  fields: [
    heading(),
    defineField({
      name: 'source',
      type: 'string',
      initialValue: 'allCustomers',
      options: {
        list: [
          { title: 'All customer stories', value: 'allCustomers' },
          { title: 'Pick stories', value: 'manual' },
        ],
        layout: 'radio',
      },
    }),
    defineField({
      name: 'logos',
      type: 'array',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'customerStory' }] })],
      hidden: hiddenUnless('source', 'manual'),
      validation: (rule) =>
        rule
          .unique()
          .custom((value: unknown[] | undefined, context) =>
            (context.parent as { source?: string } | undefined)?.source === 'manual' &&
            !value?.length
              ? 'Pick at least one story'
              : true,
          ),
    }),
    defineField({ name: 'compact', type: 'boolean', initialValue: false }),
  ],
})

export const featureSplit = defineBlock({
  name: 'featureSplit',
  title: 'Feature (text + media)',
  icon: SplitHorizontalIcon,
  fields: [
    defineField({ name: 'eyebrow', type: 'string' }),
    heading(true),
    defineField({ name: 'text', type: 'text', rows: 4 }),
    defineField({
      name: 'bullets',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
      validation: (rule) => rule.max(5),
    }),
    defineField({ name: 'media', type: 'blockMedia', validation: (rule) => rule.required() }),
    defineField({
      name: 'reverse',
      title: 'Media on the left',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({ name: 'cta', type: 'cta' }),
  ],
})

export const featureGrid = defineBlock({
  name: 'featureGrid',
  title: 'Feature grid',
  icon: ThLargeIcon,
  fields: [
    heading(),
    defineField({ name: 'intro', type: 'text', rows: 2 }),
    defineField({
      name: 'columns',
      type: 'number',
      initialValue: 3,
      options: { list: [2, 3, 4], layout: 'radio', direction: 'horizontal' },
    }),
    defineField({
      name: 'items',
      type: 'array',
      validation: (rule) => rule.required().min(2).max(12),
      of: [
        defineArrayMember({
          name: 'featureItem',
          type: 'object',
          fields: [
            defineField({
              name: 'icon',
              type: 'string',
              options: { list: [...FEATURE_ICONS] },
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'title',
              type: 'string',
              validation: (rule) => rule.required().max(50),
            }),
            defineField({
              name: 'text',
              type: 'text',
              rows: 2,
              validation: (rule) => rule.required().max(200),
            }),
          ],
          preview: { select: { title: 'title', subtitle: 'icon' } },
        }),
      ],
    }),
  ],
})

export const stats = defineBlock({
  name: 'stats',
  title: 'Stats',
  icon: TrendUpwardIcon,
  fields: [
    heading(),
    defineField({
      name: 'items',
      type: 'array',
      of: [defineArrayMember({ type: 'stat' })],
      validation: (rule) => rule.required().min(2).max(4),
    }),
    defineField({ name: 'footnote', type: 'string' }),
  ],
})

export const testimonialBlock = defineBlock({
  name: 'testimonialBlock',
  title: 'Testimonial',
  icon: CommentIcon,
  fields: [
    defineField({
      name: 'testimonial',
      type: 'reference',
      to: [{ type: 'testimonial' }],
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: { name: 'testimonial.personName', quote: 'testimonial.quote' },
    prepare: ({ name, quote }) => ({
      title: (quote as string | undefined) ?? 'Testimonial',
      subtitle: `Testimonial – ${(name as string | undefined) ?? 'not picked'}`,
    }),
  },
})

export const integrationsShowcase = defineBlock({
  name: 'integrationsShowcase',
  title: 'Integrations showcase',
  icon: PlugIcon,
  fields: [
    heading(),
    defineField({ name: 'text', type: 'text', rows: 2 }),
    defineField({ name: 'link', type: 'cta' }),
    defineField({
      name: 'limit',
      type: 'number',
      description: 'How many featured integrations to show',
      initialValue: 12,
      validation: (rule) => rule.integer().min(4).max(24),
    }),
  ],
})

export const customerStoriesGrid = defineBlock({
  name: 'customerStoriesGrid',
  title: 'Customer stories',
  icon: ProjectsIcon,
  fields: [
    heading(),
    defineField({
      name: 'mode',
      type: 'string',
      initialValue: 'featured',
      options: {
        list: [
          { title: 'Featured stories', value: 'featured' },
          { title: 'Pick stories', value: 'manual' },
        ],
        layout: 'radio',
      },
    }),
    defineField({
      name: 'stories',
      type: 'array',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'customerStory' }] })],
      hidden: hiddenUnless('mode', 'manual'),
      validation: (rule) => rule.max(3).unique(),
    }),
  ],
})

export const pricingTable = defineBlock({
  name: 'pricingTable',
  title: 'Pricing table',
  icon: CreditCardIcon,
  fields: [
    heading(),
    defineField({
      name: 'defaultBilling',
      type: 'string',
      initialValue: 'annual',
      options: { list: ['annual', 'monthly'], layout: 'radio', direction: 'horizontal' },
    }),
  ],
})

export const pricingCalculator = defineBlock({
  name: 'pricingCalculator',
  title: 'Pricing calculator',
  icon: ControlsIcon,
  fields: [heading(), defineField({ name: 'text', type: 'text', rows: 2 })],
})

export const comparisonTable = defineBlock({
  name: 'comparisonTable',
  title: 'Plan comparison table',
  icon: StackCompactIcon,
  fields: [heading()],
})

export const faq = defineBlock({
  name: 'faq',
  title: 'FAQ',
  icon: HelpCircleIcon,
  fields: [
    heading(),
    defineField({
      name: 'items',
      type: 'array',
      validation: (rule) => rule.required().min(2).max(12),
      of: [
        defineArrayMember({
          name: 'faqItem',
          type: 'object',
          fields: [
            defineField({
              name: 'question',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'answer',
              type: 'portableTextSimple',
              validation: (rule) => rule.required(),
            }),
          ],
          preview: { select: { title: 'question' } },
        }),
      ],
    }),
  ],
})

export const stepList = defineBlock({
  name: 'stepList',
  title: 'Steps',
  icon: OlistIcon,
  fields: [
    heading(),
    defineField({
      name: 'steps',
      type: 'array',
      validation: (rule) => rule.required().min(2).max(6),
      of: [
        defineArrayMember({
          name: 'step',
          type: 'object',
          fields: [
            defineField({ name: 'title', type: 'string', validation: (rule) => rule.required() }),
            defineField({ name: 'text', type: 'text', rows: 2 }),
          ],
          preview: { select: { title: 'title', subtitle: 'text' } },
        }),
      ],
    }),
  ],
})

export const richText = defineBlock({
  name: 'richText',
  title: 'Rich text',
  icon: BlockContentIcon,
  fields: [
    defineField({ name: 'body', type: 'portableText', validation: (rule) => rule.required() }),
    defineField({
      name: 'width',
      type: 'string',
      initialValue: 'narrow',
      options: { list: ['narrow', 'wide'], layout: 'radio', direction: 'horizontal' },
    }),
  ],
  preview: { prepare: () => ({ title: 'Rich text' }) },
})

export const ctaBanner = defineBlock({
  name: 'ctaBanner',
  title: 'CTA banner',
  icon: LaunchIcon,
  fields: [heading(true), defineField({ name: 'text', type: 'text', rows: 2 }), ctas],
})

export const blockTypes = [
  hero,
  logoCloud,
  featureSplit,
  featureGrid,
  stats,
  testimonialBlock,
  integrationsShowcase,
  customerStoriesGrid,
  pricingTable,
  pricingCalculator,
  comparisonTable,
  faq,
  stepList,
  richText,
  ctaBanner,
]

export const pageBuilder = defineField({
  name: 'pageBuilder',
  title: 'Page builder',
  type: 'array',
  of: blockTypes.map((block) => defineArrayMember({ type: block.name })),
  options: {
    insertMenu: {
      views: [{ name: 'list' }],
    },
  },
  validation: (rule) =>
    rule
      .required()
      .min(1)
      .custom((blocks: { _type: string }[] | undefined) => {
        const heroes = (blocks ?? []).filter((block) => block._type === 'hero').length
        if (heroes > 1) return 'Only one hero per page – it holds the h1'
        return true
      }),
})
