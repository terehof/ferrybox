import { ArrowRightIcon } from '@sanity/icons/ArrowRight'
import { defineField, defineType } from 'sanity'

import { env } from '../../../lib/env'

const PATH = /^\/(?!\/)\S*$/

export const redirect = defineType({
  name: 'redirect',
  type: 'document',
  icon: ArrowRightIcon,
  description: 'Changes go live on the next deploy (published redirects trigger one).',
  fields: [
    defineField({
      name: 'source',
      type: 'string',
      description: 'Old path, e.g. /blog/old-post',
      validation: (rule) =>
        rule
          .required()
          .regex(PATH, { name: 'path starting with /' })
          .custom(async (value: string | undefined, context) => {
            if (!value) return true
            const id = context.document?._id.replace(/^drafts\./, '') ?? ''
            const count = await context
              .getClient({ apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION })
              .fetch<number>(
                'count(*[_type == "redirect" && source == $source && !(_id in [$id, "drafts." + $id])])',
                { source: value, id },
              )
            return count === 0 ? true : 'Another redirect already uses this source'
          }),
    }),
    defineField({
      name: 'destination',
      type: 'string',
      description: 'New path (/pricing) or a full https:// URL',
      validation: (rule) => [
        rule.required().custom((value: string | undefined, context) => {
          if (!value) return true
          if (!PATH.test(value) && !value.startsWith('https://'))
            return 'Use a path or an https:// URL'
          const source = (context.document as { source?: string } | undefined)?.source
          return value === source ? 'Destination is the same as the source' : true
        }),
        rule
          .custom(async (value: string | undefined, context) => {
            if (!value || !PATH.test(value)) return true
            const count = await context
              .getClient({ apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION })
              .fetch<number>('count(*[_type == "redirect" && source == $value])', { value })
            return count === 0 ? true : 'This destination redirects again – point to the final URL'
          })
          .warning(),
      ],
    }),
    defineField({
      name: 'permanent',
      type: 'boolean',
      initialValue: true,
      description: '308 if on, 307 if off',
    }),
  ],
  preview: {
    select: { source: 'source', destination: 'destination', permanent: 'permanent' },
    prepare: ({ source, destination, permanent }) => ({
      title: `${(source as string | undefined) ?? '?'} → ${(destination as string | undefined) ?? '?'}`,
      subtitle: permanent === false ? 'Temporary' : 'Permanent',
    }),
  },
})
